import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import {
  Card,
  Pill,
  Screen,
  SectionHeading,
  Segmented,
  SettingRow,
  ThemedText,
} from '@/components/ui/primitives';
import { Glass, Palette, Radius, Space } from '@/constants/design';
import { formatDuration, useApp, useAppState } from '@/store/app-store';

type RoomTab = 'Rooms' | 'Leaderboard' | 'Friend Stakes';

const RoomDurations = ['25m Pomodoro', '50m session', '90m strict'] as const;

export default function RoomsScreen() {
  const { state } = useApp();
  const [tab, setTab] = useState<RoomTab>('Rooms');
  const [rooms, setRooms] = useAppState('rooms');
  const [joined, setJoined] = useAppState('joined');
  const [showCreate, setShowCreate] = useState(false);
  const [roomTitle, setRoomTitle] = useState('');
  const [roomDuration, setRoomDuration] = useState<string>(RoomDurations[0]);
  const [stakesEnabled, setStakesEnabled] = useAppState('stakesEnabled');

  const onlineCount = rooms.reduce((total, room) => total + room.members, 0);

  const toggleJoin = (id: string) => {
    setJoined((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const createRoom = () => {
    const title = roomTitle.trim();
    if (!title) return;
    const id = String(Date.now());
    setRooms((prev) => [
      ...prev,
      { id, title, members: 1, duration: roomDuration, icon: 'groups' },
    ]);
    setJoined((prev) => [...prev, id]);
    setRoomTitle('');
    setShowCreate(false);
  };

  return (
    <Screen glow="violet" glowSize={280} glowTop={-70}>
      <View style={styles.header}>
        <View style={styles.headerTitles}>
          <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
            Study Together
          </ThemedText>
          <ThemedText variant="headlineMd">Focus Rooms</ThemedText>
        </View>
        <Pill tone="mint" icon="groups">
          {onlineCount} online
        </Pill>
      </View>

      <Segmented<RoomTab>
        options={['Rooms', 'Leaderboard', 'Friend Stakes']}
        value={tab}
        onChange={setTab}
      />

      {tab === 'Rooms' ? (
        <View style={styles.section}>
          <SectionHeading
            title="Live Study Rooms"
            subtitle="Stay accountable with silent co-focus"
          />
          {rooms.length === 0 ? (
            <Card style={styles.emptyCard}>
              <ThemedText variant="titleMd">No live rooms</ThemedText>
              <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                Create a room to start focusing with friends.
              </ThemedText>
            </Card>
          ) : (
            rooms.map((room) => {
              const isJoined = joined.includes(room.id);
              return (
                <Card key={room.id} style={styles.roomCard} highlighted={isJoined}>
                  <View style={styles.roomTop}>
                    <View style={styles.roomIdentity}>
                      <View style={styles.roomIconBox}>
                        <Icon name={room.icon} size={20} color={Palette.onPrimaryContainer} />
                      </View>
                      <View style={styles.roomText}>
                        <ThemedText variant="titleLg">{room.title}</ThemedText>
                        <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                          {room.duration}
                        </ThemedText>
                      </View>
                    </View>
                    <Pill tone={isJoined ? 'mint' : 'default'} textVariant="labelSm">
                      {room.members} online
                    </Pill>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => toggleJoin(room.id)}
                    style={[
                      styles.joinButton,
                      {
                        backgroundColor: isJoined
                          ? Palette.secondaryContainer
                          : Palette.primaryContainer,
                        borderColor: isJoined ? Palette.secondary : Palette.primary,
                      },
                    ]}>
                    <ThemedText
                      variant="labelLg"
                      color={
                        isJoined
                          ? Palette.onSecondaryContainer
                          : Palette.onPrimaryContainer
                      }>
                      {isJoined ? 'Joined · Leave Room' : 'Join Room'}
                    </ThemedText>
                  </Pressable>
                </Card>
              );
            })
          )}

          {showCreate ? (
            <Card style={styles.formCard}>
              <TextInput
                value={roomTitle}
                onChangeText={setRoomTitle}
                placeholder="Room name"
                placeholderTextColor={Palette.onSurfaceVariant}
                accessibilityLabel="Room name"
                style={styles.formInput}
              />
              <View style={styles.choiceRow}>
                {RoomDurations.map((duration) => (
                  <Pressable
                    key={duration}
                    accessibilityRole="button"
                    accessibilityState={{ selected: roomDuration === duration }}
                    onPress={() => setRoomDuration(duration)}
                    style={[
                      styles.choiceChip,
                      {
                        backgroundColor:
                          roomDuration === duration
                            ? Palette.primaryContainer
                            : Palette.surfaceHigh,
                        borderColor:
                          roomDuration === duration
                            ? Palette.primary
                            : Palette.outlineVariant,
                      },
                    ]}>
                    <ThemedText
                      variant="labelSm"
                      color={
                        roomDuration === duration
                          ? Palette.onPrimaryContainer
                          : Palette.onSurfaceVariant
                      }>
                      {duration}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={createRoom}
                style={styles.submitButton}>
                <ThemedText variant="labelLg" color={Palette.onPrimary}>
                  Create Room
                </ThemedText>
              </Pressable>
            </Card>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={() => setShowCreate((v) => !v)}
            style={styles.addButton}>
            <Icon name="add" size={18} color={Palette.onPrimaryContainer} />
            <ThemedText variant="labelLg" color={Palette.onPrimaryContainer}>
              {showCreate ? 'Cancel' : 'Create a room'}
            </ThemedText>
          </Pressable>
        </View>
      ) : null}

      {tab === 'Leaderboard' ? (
        <View style={styles.section}>
          <SectionHeading
            title="Global Leaderboard"
            subtitle="Your recorded focus time"
            right={<Pill tone="violet" icon="trophy">{formatDuration(state.focusSeconds)}</Pill>}
          />
          <Card style={styles.roomCard} highlighted>
            <View style={styles.roomTop}>
              <View style={styles.roomIdentity}>
                <View style={styles.roomIconBox}>
                  <Icon name="personFilled" size={20} color={Palette.onPrimaryContainer} />
                </View>
                <View style={styles.roomText}>
                  <ThemedText variant="titleLg">You</ThemedText>
                  <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
                    {state.sessionsCompleted} sessions completed
                  </ThemedText>
                </View>
              </View>
              <Pill tone="mint" textVariant="labelSm">
                {formatDuration(state.focusSeconds)}
              </Pill>
            </View>
          </Card>
          <Card style={styles.innerCard}>
            <ThemedText variant="titleMd">Focus Groups</ThemedText>
            <ThemedText variant="bodySm" color={Palette.onSurfaceVariant}>
              {joined.length > 0
                ? `${joined.length} room${joined.length === 1 ? '' : 's'} joined · ${rooms.length} created`
                : 'No focus groups yet. Join or create a room to start one.'}
            </ThemedText>
          </Card>
        </View>
      ) : null}

      {tab === 'Friend Stakes' ? (
        <View style={styles.section}>
          <SectionHeading
            title="1v1 Friend Stakes"
            subtitle="Shared streaks hurt if either breaks Strict Mode"
          />
          <Card style={styles.innerCard}>
            <SettingRow
              icon="groups"
              iconColor={Palette.error}
              label="Accountability pact"
              subtitle="No partner linked yet"
              value={stakesEnabled}
              onValueChange={setStakesEnabled}
              tone="error"
            />
            <View style={styles.stakePreview}>
              <View style={styles.stakeSide}>
                <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                  You
                </ThemedText>
                <ThemedText variant="headlineSm" color={Palette.secondary}>
                  {state.streakDays}d
                </ThemedText>
              </View>
              <Icon name="shieldLock" size={22} color={Palette.onPrimaryContainer} />
              <View style={styles.stakeSide}>
                <ThemedText variant="labelSm" color={Palette.onSurfaceVariant}>
                  Partner
                </ThemedText>
                <ThemedText variant="headlineSm" color={Palette.onSurfaceVariant}>
                  —
                </ThemedText>
              </View>
            </View>
            <ThemedText variant="bodySm" color={Palette.onErrorContainer}>
              Breaking Strict Mode or quitting early resets the shared streak for both
              partners.
            </ThemedText>
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.md,
  },
  headerTitles: {
    gap: Space.xs,
  },
  section: {
    gap: Space.md,
  },
  emptyCard: {
    gap: Space.xs,
  },
  roomCard: {
    gap: Space.md,
  },
  roomTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Space.sm,
  },
  roomIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
  },
  roomIconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: Palette.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomText: {
    flex: 1,
    gap: Space.xs,
  },
  joinButton: {
    paddingVertical: Space.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  formCard: {
    gap: Space.sm,
  },
  formInput: {
    backgroundColor: Palette.surfaceHigh,
    borderWidth: 1,
    borderColor: Palette.outlineVariant,
    borderRadius: Radius.md,
    paddingHorizontal: Space.md,
    height: 44,
    color: Palette.onSurface,
    fontFamily: 'InstrumentSans',
    fontSize: 14,
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Space.sm,
  },
  choiceChip: {
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  submitButton: {
    backgroundColor: Palette.primary,
    borderRadius: Radius.md,
    paddingVertical: Space.md,
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
    paddingVertical: Space.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Palette.primary,
  },
  innerCard: {
    gap: Space.md,
  },
  stakePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Glass.mintHighlight,
    borderWidth: 1,
    borderColor: Palette.secondary,
    borderRadius: Radius.md,
    paddingVertical: Space.md,
  },
  stakeSide: {
    alignItems: 'center',
    gap: Space.xs,
  },
});
