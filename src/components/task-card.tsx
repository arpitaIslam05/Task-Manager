import { Link } from 'expo-router';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AppTheme, BoardAccents, Colors, PriorityColors } from '@/constants/theme';
import type { BoardStatus, Task, TaskPriority } from '@/types/task';
import { getDeadlineColors, getDeadlineLabel, getDeadlineState } from '@/utils/deadline';

type TaskCardProps = {
  onDragEnd?: (taskId: string, absoluteX: number, absoluteY: number) => void;
  onDragMove?: (absoluteX: number, absoluteY: number) => void;
  onDragStart?: (taskId: string) => void;
  onMoveTask: (taskId: string, nextStatus: BoardStatus) => void;
  task: Task;
};

const moveOptions: { label: string; value: BoardStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'Ongoing', value: 'ongoing' },
  { label: 'Done', value: 'done' },
];

function formatPriority(priority: TaskPriority) {
  return priority[0].toUpperCase() + priority.slice(1);
}

function formatDeadline(task: Task) {
  if (task.status === 'done') {
    return 'Completed';
  }

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(task.deadline));
}

export function TaskCard({
  onDragEnd,
  onDragMove,
  onDragStart,
  onMoveTask,
  task,
}: TaskCardProps) {
  const commentText = task.comments.length === 1 ? '1 comment' : `${task.comments.length} comments`;
  const deadlineState = getDeadlineState(task);
  const deadlineColors = getDeadlineColors(deadlineState);
  const isDone = deadlineState === 'completed';
  const dragScale = useSharedValue(1);
  const dragTranslateX = useSharedValue(0);
  const dragTranslateY = useSharedValue(0);

  const animatedCardStyle = useAnimatedStyle(() => ({
    opacity: dragScale.value > 1 ? 0.94 : 1,
    transform: [
      { translateX: dragTranslateX.value },
      { translateY: dragTranslateY.value },
      { scale: dragScale.value },
    ],
    zIndex: dragScale.value > 1 ? 10 : 1,
  }));

  const panGesture = Gesture.Pan()
    .enabled(Boolean(onDragStart && onDragEnd))
    .minDistance(8)
    .shouldCancelWhenOutside(false)
    .onBegin(() => {
      dragScale.set(withSpring(1.03));

      if (onDragStart) {
        runOnJS(onDragStart)(task.id);
      }
    })
    .onUpdate((event) => {
      dragTranslateX.set(event.translationX);
      dragTranslateY.set(event.translationY);

      if (onDragMove) {
        runOnJS(onDragMove)(event.absoluteX, event.absoluteY);
      }
    })
    .onEnd((event) => {
      if (onDragEnd) {
        runOnJS(onDragEnd)(task.id, event.absoluteX, event.absoluteY);
      }
    })
    .onFinalize(() => {
      dragScale.set(withSpring(1));
      dragTranslateX.set(withSpring(0));
      dragTranslateY.set(withSpring(0));
    });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.taskCard,
          animatedCardStyle,
          {
            backgroundColor: deadlineColors.background,
            borderColor: deadlineColors.border,
          },
        ]}>
        <View style={[styles.dragHandle, !onDragStart && styles.hiddenDragHandle]}>
          <View style={styles.dragHandleBar} />
        </View>

        <View style={styles.cardTopRow}>
          <Text selectable style={styles.taskTitle}>
            {task.title}
          </Text>
          <View style={styles.badgeStack}>
            <View
              style={[
                styles.deadlineBadge,
                { borderColor: deadlineColors.border },
              ]}>
              <Text
                selectable
                style={[styles.deadlineBadgeText, { color: deadlineColors.text }]}>
                {getDeadlineLabel(deadlineState)}
              </Text>
            </View>
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: PriorityColors[task.priority] },
              ]}
            />
          </View>
        </View>

        <Text selectable numberOfLines={3} style={styles.taskDescription}>
          {task.description}
        </Text>

        <View style={styles.metaRow}>
          <Text selectable style={styles.metaLabel}>
            Assignee
          </Text>
          <Text selectable style={styles.metaValue}>
            {task.assignee}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text selectable style={styles.metaLabel}>
            Deadline
          </Text>
          <Text selectable style={[styles.metaValue, isDone && styles.doneText]}>
            {formatDeadline(task)}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text selectable style={styles.metaLabel}>
            Required
          </Text>
          <Text selectable style={styles.metaValue}>
            {task.requiredTime}
          </Text>
        </View>

        <View style={styles.cardFooterMeta}>
          <View
            style={[
              styles.priorityPill,
              { borderColor: PriorityColors[task.priority] },
            ]}>
            <View
              style={[
                styles.priorityDotSmall,
                { backgroundColor: PriorityColors[task.priority] },
              ]}
            />
            <Text selectable style={styles.priorityText}>
              {formatPriority(task.priority)} priority
            </Text>
          </View>
          <Text selectable style={styles.commentCount}>
            {commentText}
          </Text>
        </View>

        <View style={styles.moveArea}>
          <Text selectable style={styles.moveLabel}>
            Move to
          </Text>
          <View style={styles.moveRow}>
            {moveOptions.map((option) => {
              const isCurrentStatus = task.status === option.value;

              return (
                <Pressable
                  key={option.value}
                  disabled={isCurrentStatus}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isCurrentStatus, selected: isCurrentStatus }}
                  style={({ pressed }) => [
                    styles.moveButton,
                    isCurrentStatus && {
                      backgroundColor: BoardAccents[option.value],
                      borderColor: BoardAccents[option.value],
                    },
                    pressed && !isCurrentStatus && styles.pressed,
                  ]}
                  onPress={() => onMoveTask(task.id, option.value)}>
                  <Text
                    selectable
                    style={[
                      styles.moveButtonText,
                      isCurrentStatus && styles.currentMoveButtonText,
                    ]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Link href={{ pathname: '/task/[id]', params: { id: task.id } }} asChild>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.detailsButton, pressed && styles.pressed]}>
            <Text selectable style={styles.detailsButtonText}>
              View details
            </Text>
          </Pressable>
        </Link>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  taskCard: {
    borderWidth: 1,
    borderRadius: AppTheme.radius.lg,
    gap: 12,
    padding: 14,
    boxShadow: AppTheme.shadow.md,
  },
  dragHandle: {
    alignItems: 'center',
    marginBottom: -4,
  },
  dragHandleBar: {
    backgroundColor: Colors.light.border,
    borderRadius: AppTheme.radius.pill,
    height: 4,
    width: 42,
  },
  hiddenDragHandle: {
    opacity: 0,
  },
  cardTopRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  badgeStack: {
    alignItems: 'flex-end',
    gap: 8,
  },
  deadlineBadge: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: AppTheme.radius.pill,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deadlineBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  taskTitle: {
    color: Colors.light.text,
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
  },
  taskDescription: {
    color: Colors.light.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  priorityDot: {
    borderRadius: AppTheme.radius.pill,
    height: 12,
    marginTop: 3,
    width: 12,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  metaLabel: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  metaValue: {
    color: Colors.light.text,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
  },
  doneText: {
    color: Colors.light.successDeep,
  },
  cardFooterMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  priorityPill: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.backgroundElement,
    borderWidth: 1,
    borderRadius: AppTheme.radius.pill,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  priorityDotSmall: {
    borderRadius: AppTheme.radius.pill,
    height: 7,
    width: 7,
  },
  priorityText: {
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '800',
  },
  commentCount: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
  moveArea: {
    borderTopColor: Colors.light.border,
    borderTopWidth: 1,
    gap: 8,
    paddingTop: 12,
  },
  moveLabel: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  moveRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  moveButton: {
    backgroundColor: Colors.light.background,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.pill,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  moveButtonText: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    fontWeight: '800',
  },
  currentMoveButtonText: {
    color: Colors.light.successDeep,
  },
  detailsButton: {
    alignItems: 'center',
    backgroundColor: Colors.light.backgroundElement,
    borderColor: Colors.light.primary,
    borderWidth: 1,
    borderRadius: AppTheme.radius.md,
    padding: 10,
  },
  detailsButtonText: {
    color: Colors.light.primaryDeep,
    fontSize: 12,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.72,
  },
});
