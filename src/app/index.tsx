import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';

import { BoardColumn } from '@/components/board-column';
import { TaskCard } from '@/components/task-card';
import { TaskForm } from '@/components/task-form';
import { ViewSwitcher, type ViewMode } from '@/components/view-switcher';
import { AppTheme, BoardAccents, Colors } from '@/constants/theme';
import { useTaskBoard } from '@/hooks/use-task-board';
import type { BoardStatus, Task } from '@/types/task';
import { getDeadlineColors, getDeadlineState } from '@/utils/deadline';
import { sortTasksByDeadline } from '@/utils/task-sorting';

const boards: { id: BoardStatus; title: string; accent: string }[] = [
  { id: 'pending', title: 'Pending', accent: BoardAccents.pending },
  { id: 'ongoing', title: 'Ongoing', accent: BoardAccents.ongoing },
  { id: 'done', title: 'Done', accent: BoardAccents.done },
];

type DropZone = {
  height: number;
  status: BoardStatus;
  width: number;
  x: number;
  y: number;
};

export default function HomeScreen() {
  const columnRefs = useRef<Record<BoardStatus, View | null>>({
    pending: null,
    ongoing: null,
    done: null,
  });
  const dropZonesRef = useRef<DropZone[]>([]);
  const [activeDropStatus, setActiveDropStatus] = useState<BoardStatus | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const { addTask, moveTask, tasks } = useTaskBoard();
  const { width } = useWindowDimensions();
  const isCompact = width < 440;

  function getTasksByStatus(status: BoardStatus) {
    return tasks.filter((task) => task.status === status);
  }

  const sortedTasks = useMemo(() => sortTasksByDeadline(tasks), [tasks]);
  const doneTaskCount = getTasksByStatus('done').length;
  const openTaskCount = tasks.length - doneTaskCount;

  const updateDropZones = useCallback(() => {
    const nextDropZones: DropZone[] = [];
    let pendingMeasurements = boards.length;

    function finishMeasurement() {
      pendingMeasurements -= 1;

      if (pendingMeasurements === 0) {
        dropZonesRef.current = nextDropZones;
      }
    }

    boards.forEach((board) => {
      const column = columnRefs.current[board.id];

      if (!column) {
        finishMeasurement();
        return;
      }

      column.measureInWindow((x, y, width, height) => {
        nextDropZones.push({
          height,
          status: board.id,
          width,
          x,
          y,
        });
        finishMeasurement();
      });
    });
  }, []);

  const getDropStatusAtPoint = useCallback((absoluteX: number, absoluteY: number) => {
    const nextDropZone = dropZonesRef.current.find(
      (dropZone) =>
        absoluteX >= dropZone.x &&
        absoluteX <= dropZone.x + dropZone.width &&
        absoluteY >= dropZone.y &&
        absoluteY <= dropZone.y + dropZone.height
    );

    return nextDropZone?.status ?? null;
  }, []);

  const handleDragStart = useCallback((taskId: string) => {
    setDraggedTaskId(taskId);
    updateDropZones();
  }, [updateDropZones]);

  const handleDragMove = useCallback(
    (absoluteX: number, absoluteY: number) => {
      setActiveDropStatus(getDropStatusAtPoint(absoluteX, absoluteY));
    },
    [getDropStatusAtPoint]
  );

  const handleDragEnd = useCallback(
    (taskId: string, absoluteX: number, absoluteY: number) => {
      const nextStatus = getDropStatusAtPoint(absoluteX, absoluteY);

      if (nextStatus) {
        moveTask(taskId, nextStatus);
      }

      setActiveDropStatus(null);
      setDraggedTaskId(null);
    },
    [getDropStatusAtPoint, moveTask]
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, isCompact && styles.compactContent]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled">
      <View style={[styles.header, isCompact && styles.compactHeader]}>
        <View style={styles.titleBlock}>
          <Text selectable style={styles.eyebrow}>
            Visual Productivity
          </Text>
          <Text selectable style={styles.title}>
            Task Manager
          </Text>
        </View>

        <Pressable
          accessibilityLabel={isFormVisible ? 'Close new task form' : 'Add a new task'}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.addButton,
            isCompact && styles.compactAddButton,
            pressed && styles.pressed,
          ]}
          onPress={() => setIsFormVisible((currentValue) => !currentValue)}>
          <Text selectable style={styles.addButtonIcon}>
            {isFormVisible ? 'x' : '+'}
          </Text>
          <Text selectable style={styles.addButtonText}>
            {isFormVisible ? 'Close' : 'Add task'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.summaryRow}>
        <View style={[styles.summaryItem, styles.tasksSummary]}>
          <Text selectable style={styles.summaryValue}>
            {tasks.length}
          </Text>
          <Text selectable style={styles.summaryLabel}>
            Tasks
          </Text>
        </View>
        <View style={[styles.summaryItem, styles.boardsSummary]}>
          <Text selectable style={styles.summaryValue}>
            3
          </Text>
          <Text selectable style={styles.summaryLabel}>
            Boards
          </Text>
        </View>
        <View style={[styles.summaryItem, styles.doneSummary]}>
          <Text selectable style={styles.summaryValue}>
            {doneTaskCount}
          </Text>
          <Text selectable style={styles.summaryLabel}>
            Done
          </Text>
        </View>
      </View>

      {isFormVisible && (
        <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOutUp.duration(160)}>
          <TaskForm
            onCancel={() => setIsFormVisible(false)}
            onSubmit={async (input) => {
              await addTask(input);
              setIsFormVisible(false);
            }}
          />
        </Animated.View>
      )}

      <ViewSwitcher value={viewMode} onChange={setViewMode} />

      {viewMode === 'board' ? (
        <ScrollView
          horizontal
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.boardRow}>
          {boards.map((board) => {
            const boardTasks = getTasksByStatus(board.id);

            return (
              <BoardColumn
                ref={(column) => {
                  columnRefs.current[board.id] = column;
                }}
                key={board.id}
                accent={board.accent}
                isDropTarget={draggedTaskId !== null && activeDropStatus === board.id}
                onLayout={updateDropZones}
                taskCount={boardTasks.length}
                title={board.title}>
                {boardTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onDragEnd={handleDragEnd}
                    onDragMove={handleDragMove}
                    onDragStart={handleDragStart}
                    onMoveTask={moveTask}
                  />
                ))}
              </BoardColumn>
            );
          })}
        </ScrollView>
      ) : (
        <View style={styles.listView}>
          <View style={styles.listHeader}>
            <View>
              <Text selectable style={styles.listTitle}>
                Deadline List
              </Text>
              <Text selectable style={styles.listSubtitle}>
                Earliest active tasks first, completed tasks last
              </Text>
            </View>
            <View style={styles.listCounter}>
              <Text selectable style={styles.listCounterValue}>
                {openTaskCount}
              </Text>
              <Text selectable style={styles.listCounterLabel}>
                Open
              </Text>
            </View>
          </View>

          {sortedTasks.length > 0 ? (
            sortedTasks.map((task) => (
              <View
                key={task.id}
                style={[
                  styles.listItem,
                  task.status === 'done' && styles.completedListItem,
                ]}>
                <View style={styles.listItemHeader}>
                  <Text selectable style={styles.listDeadline}>
                    {formatListDeadline(task)}
                  </Text>
                  <View
                    style={[
                      styles.listStatus,
                      {
                        backgroundColor: getDeadlineColors(getDeadlineState(task)).background,
                        borderColor: getDeadlineColors(getDeadlineState(task)).border,
                      },
                    ]}>
                    <Text
                      selectable
                      style={[
                        styles.listStatusText,
                        { color: getDeadlineColors(getDeadlineState(task)).text },
                      ]}>
                      {formatStatus(task.status)}
                    </Text>
                  </View>
                </View>
                <TaskCard task={task} onMoveTask={moveTask} />
              </View>
            ))
          ) : (
            <View style={styles.emptyList}>
              <Text selectable style={styles.emptyListTitle}>
                No tasks yet
              </Text>
              <Text selectable style={styles.emptyListText}>
                Add your first task to begin.
              </Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function formatStatus(status: BoardStatus) {
  if (status === 'pending') {
    return 'Pending';
  }

  if (status === 'ongoing') {
    return 'Ongoing';
  }

  return 'Done';
}

function formatListDeadline(task: Task) {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(task.deadline));
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    alignSelf: 'center',
    maxWidth: 1280,
    padding: 20,
    gap: 18,
    width: '100%',
  },
  compactContent: {
    paddingHorizontal: 16,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
  },
  compactHeader: {
    alignItems: 'flex-start',
    flexDirection: 'column',
  },
  compactAddButton: {
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    color: Colors.light.text,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 0,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    borderRadius: AppTheme.radius.md,
    flexDirection: 'row',
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    boxShadow: '0 4px 12px rgba(249, 115, 22, 0.2)',
  },
  addButtonIcon: {
    color: Colors.light.white,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 20,
  },
  addButtonText: {
    color: Colors.light.white,
    fontSize: 14,
    fontWeight: '800',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryItem: {
    backgroundColor: Colors.light.backgroundElement,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.lg,
    borderWidth: 1,
    borderTopWidth: 3,
    flex: 1,
    gap: 2,
    padding: 14,
    boxShadow: AppTheme.shadow.sm,
  },
  tasksSummary: {
    borderTopColor: Colors.light.primary,
  },
  boardsSummary: {
    borderTopColor: Colors.light.warning,
  },
  doneSummary: {
    borderTopColor: Colors.light.success,
  },
  summaryValue: {
    color: Colors.light.text,
    fontSize: 22,
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
  },
  summaryLabel: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  boardRow: {
    gap: 14,
    paddingBottom: 20,
  },
  listView: {
    gap: 14,
    paddingBottom: 20,
  },
  listHeader: {
    alignItems: 'center',
    backgroundColor: Colors.light.backgroundElement,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    justifyContent: 'space-between',
    padding: 14,
    boxShadow: AppTheme.shadow.sm,
  },
  listTitle: {
    color: Colors.light.text,
    fontSize: 17,
    fontWeight: '800',
  },
  listSubtitle: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  listCounter: {
    alignItems: 'center',
    backgroundColor: Colors.light.primarySoft,
    borderRadius: AppTheme.radius.lg,
    minWidth: 62,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  listCounterValue: {
    color: Colors.light.primaryDeep,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
  },
  listCounterLabel: {
    color: Colors.light.primaryDeep,
    fontSize: 11,
    fontWeight: '800',
  },
  listItem: {
    gap: 8,
  },
  completedListItem: {
    opacity: 0.88,
  },
  listItemHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  listDeadline: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '800',
  },
  listStatus: {
    backgroundColor: Colors.light.primarySoft,
    borderColor: Colors.light.columnBorder,
    borderWidth: 1,
    borderRadius: AppTheme.radius.pill,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  listStatusText: {
    color: Colors.light.primaryDeep,
    fontSize: 12,
    fontWeight: '800',
  },
  emptyList: {
    alignItems: 'center',
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.lg,
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: 5,
    padding: 28,
  },
  emptyListTitle: {
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyListText: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.76,
  },
});
