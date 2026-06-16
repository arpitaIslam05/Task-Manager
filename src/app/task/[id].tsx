import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppTheme, BoardAccents, Colors, PriorityColors } from '@/constants/theme';
import { useTaskBoard } from '@/hooks/use-task-board';
import type { BoardStatus, TaskPriority } from '@/types/task';
import { getDeadlineColors, getDeadlineState } from '@/utils/deadline';

const statusOptions: { label: string; value: BoardStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'Ongoing', value: 'ongoing' },
  { label: 'Done', value: 'done' },
];

function formatStatus(status: BoardStatus) {
  if (status === 'pending') {
    return 'Pending';
  }

  if (status === 'ongoing') {
    return 'Ongoing';
  }

  return 'Done';
}

function formatPriority(priority: TaskPriority) {
  return priority[0].toUpperCase() + priority.slice(1);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addComment, moveTask, tasks } = useTaskBoard();
  const [author, setAuthor] = useState('');
  const [commentError, setCommentError] = useState('');
  const [message, setMessage] = useState('');

  const task = tasks.find((currentTask) => currentTask.id === id);

  if (!task) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic">
        <Stack.Screen options={{ title: 'Task not found' }} />
        <View style={styles.card}>
          <Text selectable style={styles.title}>
            Task not found
          </Text>
          <Text selectable style={styles.mutedText}>
            This task may have been removed or the link is incorrect.
          </Text>
          <Link href="/" asChild>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text selectable style={styles.primaryButtonText}>
                Back to Board
              </Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    );
  }

  const deadlineColors = getDeadlineColors(getDeadlineState(task));

  function handleAddComment() {
    if (!task) {
      return;
    }

    if (!message.trim()) {
      setCommentError('Write a comment before adding it.');
      return;
    }

    addComment(task.id, author, message);
    setAuthor('');
    setCommentError('');
    setMessage('');
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Task Details' }} />

      <View style={[styles.header, { borderLeftColor: deadlineColors.border }]}>
        <Text selectable style={[styles.eyebrow, { color: deadlineColors.text }]}>
          {formatStatus(task.status)}
        </Text>
        <Text selectable style={styles.title}>
          {task.title}
        </Text>
        <Text selectable style={styles.description}>
          {task.description}
        </Text>
      </View>

      <View style={styles.infoGrid}>
        <InfoTile label="Status" value={formatStatus(task.status)} />
        <InfoTile label="Assignee" value={task.assignee} />
        <InfoTile label="Required time" value={task.requiredTime} />
        <InfoTile label="Deadline" value={formatDate(task.deadline)} />
        <InfoTile label="Reminder" value={task.reminderAt ? formatDate(task.reminderAt) : 'Not set'} />
        <InfoTile label="Created" value={formatDate(task.createdAt)} />
        <InfoTile label="Updated" value={formatDate(task.updatedAt)} />
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text selectable style={styles.sectionTitle}>
            Status
          </Text>
          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: PriorityColors[task.priority] },
            ]}>
            <Text selectable style={styles.priorityBadgeText}>
              {formatPriority(task.priority)}
            </Text>
          </View>
        </View>

        <View style={styles.segmentRow}>
          {statusOptions.map((option) => {
            const isSelected = task.status === option.value;

            return (
              <Pressable
                key={option.value}
                disabled={isSelected}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected, disabled: isSelected }}
                style={({ pressed }) => [
                  styles.segmentButton,
                  isSelected && {
                    backgroundColor: BoardAccents[option.value],
                    borderColor: BoardAccents[option.value],
                  },
                  pressed && !isSelected && styles.pressed,
                ]}
                onPress={() => moveTask(task.id, option.value)}>
                <Text
                  selectable
                  style={[
                    styles.segmentText,
                    isSelected && styles.selectedSegmentText,
                  ]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text selectable style={styles.sectionTitle}>
            Comments
          </Text>
          <CountBadge count={task.comments.length} />
        </View>

        <View style={styles.commentForm}>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            placeholderTextColor={Colors.light.textSecondary}
            value={author}
            onChangeText={(value) => {
              setAuthor(value);
              setCommentError('');
            }}
          />
          <TextInput
            multiline
            style={[styles.input, styles.commentInput]}
            placeholder="Write a comment"
            placeholderTextColor={Colors.light.textSecondary}
            value={message}
            onChangeText={(value) => {
              setMessage(value);
              setCommentError('');
            }}
          />
          {commentError ? (
            <Text selectable style={styles.errorText}>
              {commentError}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            onPress={handleAddComment}>
            <Text selectable style={styles.primaryButtonText}>
              Add Comment
            </Text>
          </Pressable>
        </View>

        <View style={styles.itemList}>
          {task.comments.length > 0 ? (
            [...task.comments].reverse().map((comment) => (
              <View key={comment.id} style={styles.noteItem}>
                <View style={styles.noteHeader}>
                  <Text selectable style={styles.noteTitle}>
                    {comment.author}
                  </Text>
                  <Text selectable style={styles.noteDate}>
                    {formatDate(comment.createdAt)}
                  </Text>
                </View>
                <Text selectable style={styles.mutedText}>
                  {comment.message}
                </Text>
              </View>
            ))
          ) : (
            <Text selectable style={styles.mutedText}>
              No comments yet.
            </Text>
          )}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text selectable style={styles.sectionTitle}>
            Activity Log
          </Text>
          <CountBadge count={task.activity.length} />
        </View>
        <View style={styles.itemList}>
          {task.activity.length > 0 ? (
            [...task.activity].reverse().map((activity) => (
              <View key={activity.id} style={styles.noteItem}>
                <Text selectable style={styles.noteTitle}>
                  {formatDate(activity.createdAt)}
                </Text>
                <Text selectable style={styles.mutedText}>
                  {activity.message}
                </Text>
              </View>
            ))
          ) : (
            <Text selectable style={styles.mutedText}>
              No activity yet.
            </Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoTile}>
      <Text selectable style={styles.infoLabel}>
        {label}
      </Text>
      <Text selectable style={styles.infoValue}>
        {value}
      </Text>
    </View>
  );
}

function CountBadge({ count }: { count: number }) {
  return (
    <Text selectable style={styles.countBadge}>
      {count}
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Colors.light.background,
    flex: 1,
  },
  content: {
    alignSelf: 'center',
    gap: 16,
    maxWidth: 760,
    padding: 20,
    paddingBottom: 36,
    width: '100%',
  },
  header: {
    borderLeftWidth: 4,
    gap: 8,
    paddingLeft: 14,
  },
  eyebrow: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    color: Colors.light.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0,
  },
  description: {
    color: Colors.light.textSecondary,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  infoTile: {
    backgroundColor: Colors.light.backgroundElement,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.lg,
    borderWidth: 1,
    flexGrow: 1,
    gap: 4,
    minWidth: 150,
    padding: 14,
    boxShadow: AppTheme.shadow.sm,
  },
  infoLabel: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  infoValue: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '800',
  },
  card: {
    backgroundColor: Colors.light.backgroundElement,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.xl,
    borderWidth: 1,
    gap: 12,
    padding: 16,
    boxShadow: AppTheme.shadow.sm,
  },
  sectionTitle: {
    color: Colors.light.text,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    borderRadius: AppTheme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  priorityBadgeText: {
    color: Colors.light.white,
    fontSize: 13,
    fontWeight: '800',
  },
  segmentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  segmentButton: {
    backgroundColor: Colors.light.background,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  segmentText: {
    color: Colors.light.textSecondary,
    fontSize: 13,
    fontWeight: '800',
  },
  selectedSegmentText: {
    color: Colors.light.white,
  },
  commentForm: {
    gap: 10,
  },
  input: {
    backgroundColor: Colors.light.background,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.md,
    borderWidth: 1,
    color: Colors.light.text,
    fontSize: 14,
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  commentInput: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    borderRadius: AppTheme.radius.md,
    padding: 13,
  },
  primaryButtonText: {
    color: Colors.light.white,
    fontSize: 14,
    fontWeight: '800',
  },
  errorText: {
    color: Colors.light.danger,
    fontSize: 13,
    fontWeight: '800',
  },
  itemList: {
    gap: 0,
  },
  noteItem: {
    borderBottomColor: Colors.light.border,
    borderBottomWidth: 1,
    gap: 6,
    paddingVertical: 12,
  },
  noteHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  noteTitle: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '800',
  },
  noteDate: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  mutedText: {
    color: Colors.light.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  countBadge: {
    backgroundColor: Colors.light.primarySoft,
    borderRadius: AppTheme.radius.pill,
    color: Colors.light.primaryDeep,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
    minWidth: 28,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 5,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
