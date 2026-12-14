import { useCallback, useEffect, useMemo, useState } from 'react';
import { CreateCircleModal } from './components/CreateCircleModal';
import { DiscoveryFeed, ScoredFeedEntry } from './components/DiscoveryFeed';
import { DmDrawer } from './components/DmDrawer';
import { GroupDetailRoom } from './components/GroupDetailRoom';
import { Header } from './components/Header';
import { LeftRail } from './components/LeftRail';
import { MessagesView } from './components/MessagesView';
import { MobileNav } from './components/MobileNav';
import { OnboardingModal } from './components/OnboardingModal';
import { ProfileConnectionView } from './components/ProfileConnectionView';
import { ReportBlockModal } from './components/ReportBlockModal';
import { RightRail, SuggestedPeerMatch } from './components/RightRail';
import { SEED_WORKSPACE } from './data/seedData';
import { scoreGroupMatch, scoreUserMatch } from './services/matching';
import {
  LocalStorageSocialRepository,
  WorkspaceSnapshot,
} from './services/repository';
import {
  ActiveView,
  DirectMessage,
  FeedTab,
  Group,
  LocationMode,
  LookingForOption,
  SafetyReport,
  ThreadPost,
  User,
} from './types';

const repository = new LocalStorageSocialRepository(SEED_WORKSPACE);

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceSnapshot>(SEED_WORKSPACE);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [safetyNotice, setSafetyNotice] = useState<string | null>(null);

  // Navigation & View state
  const [activeView, setActiveView] = useState<ActiveView>('discover');
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    SEED_WORKSPACE.groups[0].id
  );
  const [selectedPeerId, setSelectedPeerId] = useState<string | null>(null);
  const [selectedThreadPeerId, setSelectedThreadPeerId] = useState<string>(
    'user-maya'
  );

  // Feed filters state
  const [activeTab, setActiveTab] = useState<FeedTab>('recommended');
  const [modeFilter, setModeFilter] = useState<LocationMode | null>(null);
  const [lookingForFilter, setLookingForFilter] =
    useState<LookingForOption | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('Portland, OR');

  // Modals & Drawers
  const [dmState, setDmState] = useState<{
    isOpen: boolean;
    peerId: string | null;
    overridePrompt?: string;
  }>({ isOpen: false, peerId: null });
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [reportState, setReportState] = useState<{
    isOpen: boolean;
    targetType: 'user' | 'group' | 'post';
    targetId: string;
    targetLabel: string;
    canBlockUserId?: string;
  }>({
    isOpen: false,
    targetType: 'user',
    targetId: '',
    targetLabel: '',
  });

  const loadWorkspace = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await repository.loadWorkspace();
      setWorkspace(data);
    } catch {
      setErrorMessage('Could not load community data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const updateWorkspace = useCallback(
    (updater: (prev: WorkspaceSnapshot) => WorkspaceSnapshot) => {
      setWorkspace((prev) => {
        const next = updater(prev);
        void repository.saveWorkspace(next).catch(() => {
          setErrorMessage('Changes could not be saved locally.');
        });
        return next;
      });
    },
    []
  );

  const usersById = useMemo(() => {
    const map: Record<string, User> = {};
    for (const u of workspace.users) {
      map[u.id] = u;
    }
    return map;
  }, [workspace.users]);

  const currentUser = useMemo(
    () => usersById[workspace.currentUserId] || workspace.users[0],
    [usersById, workspace.currentUserId, workspace.users]
  );

  const otherUsers = useMemo(
    () =>
      workspace.users.filter(
        (u) =>
          u.id !== currentUser.id && !workspace.blockedUserIds.includes(u.id)
      ),
    [workspace.users, currentUser.id, workspace.blockedUserIds]
  );

  const blockedUsers = useMemo(
    () =>
      workspace.users.filter((u) => workspace.blockedUserIds.includes(u.id)),
    [workspace.users, workspace.blockedUserIds]
  );

  const suggestedMatches: SuggestedPeerMatch[] = useMemo(() => {
    return otherUsers
      .map((user) => ({
        user,
        match: scoreUserMatch(currentUser, user),
      }))
      .sort((a, b) => b.match.score - a.match.score);
  }, [otherUsers, currentUser]);

  const feedEntries: ScoredFeedEntry[] = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const scoredGroups: ScoredFeedEntry[] = workspace.groups
      .filter((group) => {
        if (activeTab === 'peers') return false;
        if (modeFilter && group.locationMode !== modeFilter) return false;
        if (lookingForFilter && group.category !== lookingForFilter)
          return false;

        if (selectedCity === 'Online Only') {
          if (group.locationMode === 'local') return false;
        } else if (selectedCity !== 'All Cities') {
          if (
            group.locationMode === 'local' &&
            group.city.toLowerCase() !== selectedCity.toLowerCase()
          ) {
            return false;
          }
        }

        if (selectedTopic && !group.tags.includes(selectedTopic)) {
          return false;
        }

        if (query) {
          const haystack = `${group.title} ${group.description} ${group.tags.join(' ')} ${group.city} ${group.category}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }

        return true;
      })
      .map((group) => ({
        kind: 'group' as const,
        group,
        match: scoreGroupMatch(currentUser, group),
      }));

    const scoredPeers: ScoredFeedEntry[] = otherUsers
      .filter((peer) => {
        if (activeTab === 'groups' || activeTab === 'meetups') return false;
        if (modeFilter === 'online') {
          if (
            !peer.lookingFor.includes('Study group') &&
            !peer.lookingFor.includes('Accountability')
          ) {
            return false;
          }
        }
        if (
          lookingForFilter &&
          !peer.lookingFor.includes(lookingForFilter)
        ) {
          return false;
        }

        if (
          selectedCity !== 'All Cities' &&
          selectedCity !== 'Online Only' &&
          peer.city.toLowerCase() !== selectedCity.toLowerCase()
        ) {
          return false;
        }

        if (selectedTopic && !peer.interestTags.includes(selectedTopic)) {
          return false;
        }

        if (query) {
          const haystack = `${peer.name} ${peer.handle} ${peer.role} ${peer.bio} ${peer.connectionIntent} ${peer.interestTags.join(' ')} ${peer.city}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }

        return true;
      })
      .map((user) => ({
        kind: 'peer' as const,
        user,
        match: scoreUserMatch(currentUser, user),
      }));

    if (activeTab === 'peers') {
      return scoredPeers.sort((a, b) => b.match.score - a.match.score);
    }

    if (activeTab === 'groups' || activeTab === 'meetups') {
      return scoredGroups.sort((a, b) => b.match.score - a.match.score);
    }

    // Recommended: combine groups & top peers ranked by computed match score
    return [...scoredGroups, ...scoredPeers].sort(
      (a, b) => b.match.score - a.match.score
    );
  }, [
    workspace.groups,
    otherUsers,
    currentUser,
    activeTab,
    modeFilter,
    lookingForFilter,
    selectedCity,
    selectedTopic,
    searchQuery,
  ]);

  const joinedGroupsCount = useMemo(
    () =>
      workspace.groups.filter((g) => g.memberIds.includes(currentUser.id))
        .length,
    [workspace.groups, currentUser.id]
  );

  const unreadMessagesCount = useMemo(() => {
    const unreadSenders = new Set(
      workspace.messages
        .filter(
          (m) =>
            m.recipientId === currentUser.id &&
            m.read === false &&
            !workspace.blockedUserIds.includes(m.senderId)
        )
        .map((m) => m.senderId)
    );
    return unreadSenders.size;
  }, [workspace.messages, currentUser.id, workspace.blockedUserIds]);

  const handleUpdateUser = (updates: Partial<User>) => {
    updateWorkspace((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, ...updates } : u
      ),
    }));
  };

  const handleToggleJoin = (groupId: string) => {
    updateWorkspace((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== groupId) return g;
        const joined = g.memberIds.includes(currentUser.id);
        const memberIds = joined
          ? g.memberIds.filter((id) => id !== currentUser.id)
          : [...g.memberIds, currentUser.id];
        return { ...g, memberIds };
      }),
    }));
  };

  const handleToggleRsvp = (groupId: string) => {
    updateWorkspace((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== groupId) return g;
        const rsvped = g.rsvpedMemberIds.includes(currentUser.id);
        const rsvpedMemberIds = rsvped
          ? g.rsvpedMemberIds.filter((id) => id !== currentUser.id)
          : [...g.rsvpedMemberIds, currentUser.id];
        return { ...g, rsvpedMemberIds };
      }),
    }));
  };

  const handleCreateThread = (groupId: string, title: string, body: string) => {
    const newPost: ThreadPost = {
      id: `post-${Date.now()}`,
      groupId,
      authorId: currentUser.id,
      title,
      body,
      createdAt: 'Just now',
      replies: [],
    };
    updateWorkspace((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));
  };

  const handleAddReply = (postId: string, body: string) => {
    updateWorkspace((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          replies: [
            ...p.replies,
            {
              id: `rep-${Date.now()}`,
              postId,
              authorId: currentUser.id,
              body,
              createdAt: 'Just now',
            },
          ],
        };
      }),
    }));
  };

  const handleSendDirectMessage = (
    recipientId: string,
    starterMessage: string
  ) => {
    const newDm: DirectMessage = {
      id: `dm-${Date.now()}`,
      senderId: currentUser.id,
      recipientId,
      starterMessage,
      createdAt: 'Just now',
      read: true,
    };
    updateWorkspace((prev) => ({
      ...prev,
      messages: [...prev.messages, newDm],
    }));
    setSelectedThreadPeerId(recipientId);
  };

  const handleSelectThreadPeer = (peerId: string) => {
    setSelectedThreadPeerId(peerId);
    updateWorkspace((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.senderId === peerId && m.recipientId === currentUser.id
          ? { ...m, read: true }
          : m
      ),
    }));
  };

  const handlePublishCircle = (data: {
    title: string;
    description: string;
    category: LookingForOption;
    locationMode: LocationMode;
    city: string;
    tags: string[];
    scheduleLabel: string;
    meetupLocation: string;
  }) => {
    const newGroup: Group = {
      id: `group-${Date.now()}`,
      title: data.title,
      description: data.description,
      category: data.category,
      locationMode: data.locationMode,
      city: data.city,
      tags: data.tags,
      memberIds: [currentUser.id],
      createdAt: new Date().toISOString(),
      hostId: currentUser.id,
      scheduleLabel: data.scheduleLabel,
      nextMeetupDate: data.scheduleLabel.split('·')[1]?.trim() || 'Upcoming',
      meetupLocation: data.meetupLocation,
      rsvpedMemberIds: [currentUser.id],
    };

    const welcomePost: ThreadPost = {
      id: `post-${Date.now()}`,
      groupId: newGroup.id,
      authorId: currentUser.id,
      title: `Welcome to ${newGroup.title}`,
      body: `Started this circle around ${newGroup.tags.join(', ')}. Drop an intro below or RSVP if the schedule works for you!`,
      createdAt: 'Just now',
      replies: [],
    };

    updateWorkspace((prev) => ({
      ...prev,
      groups: [newGroup, ...prev.groups],
      posts: [welcomePost, ...prev.posts],
    }));
    setActiveView('discover');
    setActiveTab('recommended');
  };

  const handleBlockUser = (userId: string) => {
    const targetName = usersById[userId]?.name || 'user';
    updateWorkspace((prev) => ({
      ...prev,
      blockedUserIds: prev.blockedUserIds.includes(userId)
        ? prev.blockedUserIds
        : [...prev.blockedUserIds, userId],
    }));
    setSelectedPeerId(null);
    setActiveView('discover');
    setSafetyNotice(`Blocked ${targetName}. You can manage blocked users in your Profile.`);
  };

  const handleUnblockUser = (userId: string) => {
    updateWorkspace((prev) => ({
      ...prev,
      blockedUserIds: prev.blockedUserIds.filter((id) => id !== userId),
    }));
  };

  const handleSubmitReport = (
    reason: string,
    details: string,
    alsoBlock: boolean
  ) => {
    const report: SafetyReport = {
      id: `rep-${Date.now()}`,
      targetType: reportState.targetType,
      targetId: reportState.targetId,
      targetLabel: reportState.targetLabel,
      reason,
      details,
      createdAt: new Date().toISOString(),
    };
    updateWorkspace((prev) => ({
      ...prev,
      reports: [...prev.reports, report],
      blockedUserIds:
        alsoBlock &&
        reportState.canBlockUserId &&
        !prev.blockedUserIds.includes(reportState.canBlockUserId)
          ? [...prev.blockedUserIds, reportState.canBlockUserId]
          : prev.blockedUserIds,
    }));
    if (alsoBlock && reportState.canBlockUserId) {
      setSelectedPeerId(null);
      setActiveView('discover');
    }
    setSafetyNotice(
      `Report recorded for "${reportState.targetLabel}". Thank you for keeping Commonplace welcoming.`
    );
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view === 'profile') {
      setSelectedPeerId(null);
    }
    if (view === 'messages') {
      handleSelectThreadPeer(selectedThreadPeerId);
    }
  };

  const dmPeer = dmState.peerId ? usersById[dmState.peerId] || null : null;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header
        currentUser={currentUser}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        onOpenCreateModal={() => setCreateModalOpen(true)}
        onNavigate={handleNavigate}
      />

      {safetyNotice && (
        <div className="bg-light-secondary-container border-b border-light-outline-variant">
          <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-lg py-2 flex items-center justify-between gap-3 text-body-sm text-light-on-secondary-container">
            <span>{safetyNotice}</span>
            <button
              type="button"
              onClick={() => setSafetyNotice(null)}
              className="text-label-md text-light-primary hover:underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg pb-24 md:pb-gutter-xl">
        <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_300px] gap-gutter-lg items-start">
          <LeftRail
            currentUser={currentUser}
            activeView={activeView}
            activeTab={activeTab}
            joinedGroupsCount={joinedGroupsCount}
            unreadMessagesCount={unreadMessagesCount}
            selectedTopic={selectedTopic}
            onNavigate={handleNavigate}
            onSwitchToMeetups={() => {
              setActiveView('discover');
              setActiveTab('meetups');
            }}
            onSelectTopic={setSelectedTopic}
            onUpdateIntent={(connectionIntent) =>
              handleUpdateUser({ connectionIntent })
            }
            onOpenOnboarding={() => setOnboardingOpen(true)}
          />

          {activeView === 'discover' && (
            <DiscoveryFeed
              currentUserId={currentUser.id}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onRetryLoad={loadWorkspace}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              modeFilter={modeFilter}
              onModeChange={setModeFilter}
              lookingForFilter={lookingForFilter}
              onLookingForChange={setLookingForFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedTopic={selectedTopic}
              onResetAllFilters={() => {
                setModeFilter(null);
                setLookingForFilter(null);
                setSelectedTopic(null);
                setSearchQuery('');
                setSelectedCity('Portland, OR');
              }}
              onBroadenToOnline={() => {
                setModeFilter('online');
                setLookingForFilter(null);
                setSelectedTopic(null);
                setSelectedCity('All Cities');
              }}
              entries={feedEntries}
              onToggleJoin={handleToggleJoin}
              onOpenGroupRoom={(groupId) => {
                setSelectedGroupId(groupId);
                setActiveView('groups');
              }}
              onOpenPeerProfile={(userId) => {
                setSelectedPeerId(userId);
                setActiveView('profile');
              }}
              onOpenDmDrawer={(peer) =>
                setDmState({ isOpen: true, peerId: peer.id })
              }
              onOpenOnboarding={() => setOnboardingOpen(true)}
            />
          )}

          {activeView === 'groups' && (
            <GroupDetailRoom
              groups={workspace.groups}
              selectedGroupId={selectedGroupId}
              currentUser={currentUser}
              usersById={usersById}
              posts={workspace.posts}
              blockedUserIds={workspace.blockedUserIds}
              onSelectGroup={setSelectedGroupId}
              onToggleJoin={handleToggleJoin}
              onToggleRsvp={handleToggleRsvp}
              onCreateThread={handleCreateThread}
              onAddReply={handleAddReply}
              onBackToFeed={() => setActiveView('discover')}
              onOpenPeerProfile={(userId) => {
                setSelectedPeerId(userId);
                setActiveView('profile');
              }}
              onOpenDmDrawer={(peer) =>
                setDmState({ isOpen: true, peerId: peer.id })
              }
              onReportTarget={(targetType, targetId, targetLabel) =>
                setReportState({
                  isOpen: true,
                  targetType,
                  targetId,
                  targetLabel,
                })
              }
            />
          )}

          {activeView === 'messages' && (
            <MessagesView
              currentUserId={currentUser.id}
              usersById={usersById}
              messages={workspace.messages}
              blockedUserIds={workspace.blockedUserIds}
              selectedPeerId={selectedThreadPeerId}
              onSelectPeer={handleSelectThreadPeer}
              onSendMessage={handleSendDirectMessage}
              onBackToFeed={() => setActiveView('discover')}
              onOpenPeerProfile={(peerId) => {
                setSelectedPeerId(peerId);
                setActiveView('profile');
              }}
              onReportPeer={(peer) =>
                setReportState({
                  isOpen: true,
                  targetType: 'user',
                  targetId: peer.id,
                  targetLabel: peer.name,
                  canBlockUserId: peer.id,
                })
              }
            />
          )}

          {activeView === 'profile' && (
            <ProfileConnectionView
              currentUser={currentUser}
              selectedPeer={
                selectedPeerId ? usersById[selectedPeerId] || null : null
              }
              groups={workspace.groups}
              blockedUsers={blockedUsers}
              onBackToFeed={() => setActiveView('discover')}
              onSelectOwnProfile={() => setSelectedPeerId(null)}
              onUpdateUser={handleUpdateUser}
              onOpenGroupRoom={(groupId) => {
                setSelectedGroupId(groupId);
                setActiveView('groups');
              }}
              onOpenDmDrawer={(peer) =>
                setDmState({ isOpen: true, peerId: peer.id })
              }
              onOpenOnboarding={() => setOnboardingOpen(true)}
              onBlockUser={handleBlockUser}
              onUnblockUser={handleUnblockUser}
              onReportUser={(peer) =>
                setReportState({
                  isOpen: true,
                  targetType: 'user',
                  targetId: peer.id,
                  targetLabel: peer.name,
                  canBlockUserId: peer.id,
                })
              }
            />
          )}

          <RightRail
            suggestedMatches={suggestedMatches}
            onOpenPeerProfile={(userId) => {
              setSelectedPeerId(userId);
              setActiveView('profile');
            }}
            onOpenDmDrawer={(peer, overridePrompt) =>
              setDmState({ isOpen: true, peerId: peer.id, overridePrompt })
            }
          />
        </div>
      </main>

      <MobileNav activeView={activeView} onNavigate={handleNavigate} />

      <DmDrawer
        isOpen={dmState.isOpen}
        currentUser={currentUser}
        peer={dmPeer}
        overridePrompt={dmState.overridePrompt}
        onClose={() => setDmState((prev) => ({ ...prev, isOpen: false }))}
        onSendNote={handleSendDirectMessage}
        onOpenMessages={() => handleNavigate('messages')}
        onReportPeer={(peer) =>
          setReportState({
            isOpen: true,
            targetType: 'user',
            targetId: peer.id,
            targetLabel: peer.name,
            canBlockUserId: peer.id,
          })
        }
      />

      <CreateCircleModal
        isOpen={createModalOpen}
        availableTopics={currentUser.interestTags}
        defaultCity={currentUser.city}
        onClose={() => setCreateModalOpen(false)}
        onPublish={handlePublishCircle}
      />

      <OnboardingModal
        isOpen={onboardingOpen}
        currentUser={currentUser}
        onClose={() => setOnboardingOpen(false)}
        onSaveProfile={handleUpdateUser}
      />

      <ReportBlockModal
        isOpen={reportState.isOpen}
        targetType={reportState.targetType}
        targetLabel={reportState.targetLabel}
        canBlockUser={Boolean(reportState.canBlockUserId)}
        onClose={() => setReportState((prev) => ({ ...prev, isOpen: false }))}
        onSubmitReport={handleSubmitReport}
      />
    </div>
  );
}
