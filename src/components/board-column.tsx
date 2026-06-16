import { forwardRef, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AppTheme, Colors } from '@/constants/theme';

type BoardColumnProps = {
  accent: string;
  children?: ReactNode;
  isDropTarget?: boolean;
  onLayout?: () => void;
  taskCount: number;
  title: string;
};

export const BoardColumn = forwardRef<View, BoardColumnProps>(function BoardColumn(
  { accent, children, isDropTarget = false, onLayout, taskCount, title },
  ref
) {
  const { width } = useWindowDimensions();
  const columnWidth = Math.min(312, Math.max(272, width - 64));

  return (
    <View
      ref={ref}
      onLayout={onLayout}
      style={[
        styles.boardColumn,
        { width: columnWidth },
        isDropTarget && styles.dropTarget,
      ]}>
      <View style={styles.boardHeader}>
        <View style={[styles.boardAccent, { backgroundColor: accent }]} />
        <Text selectable style={styles.boardTitle}>
          {title}
        </Text>
        <Text selectable style={styles.taskCount}>
          {taskCount}
        </Text>
      </View>

      <View style={styles.cardList}>
        {taskCount > 0 ? (
          children
        ) : (
          <View style={styles.emptyState}>
            <Text selectable style={styles.emptyText}>
              {isDropTarget ? 'Release to move task' : 'No tasks here yet'}
            </Text>
            <Text selectable style={styles.emptyHint}>
              {isDropTarget ? 'This board is ready' : 'Drag a task here or add a new one'}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  boardColumn: {
    backgroundColor: Colors.light.column,
    borderColor: Colors.light.columnBorder,
    borderRadius: AppTheme.radius.xl,
    borderWidth: 1,
    minHeight: 420,
    padding: 12,
    boxShadow: AppTheme.shadow.sm,
  },
  dropTarget: {
    backgroundColor: Colors.light.primarySoft,
    borderColor: Colors.light.primary,
    boxShadow: '0 12px 28px rgba(249, 115, 22, 0.14)',
  },
  boardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 12,
  },
  boardAccent: {
    borderRadius: AppTheme.radius.pill,
    height: 10,
    width: 10,
  },
  boardTitle: {
    color: Colors.light.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
  },
  taskCount: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: AppTheme.radius.pill,
    color: Colors.light.textSecondary,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
    minWidth: 26,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
    textAlign: 'center',
  },
  cardList: {
    gap: 12,
  },
  emptyState: {
    alignItems: 'center',
    borderColor: Colors.light.columnBorder,
    borderRadius: AppTheme.radius.lg,
    borderStyle: 'dashed',
    borderWidth: 1,
    justifyContent: 'center',
    gap: 5,
    minHeight: 132,
    padding: 18,
  },
  emptyText: {
    color: Colors.light.primaryDeep,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyHint: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
    textAlign: 'center',
  },
});
