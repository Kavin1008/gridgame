import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card } from 'antd'

interface GridTileProps {
  id: number | null
  isDraggable: boolean;
  isComplete: boolean;
  isDragging: boolean;
  activeId: string | number | null;
  isDragAllowed: boolean;
}

const GridTile = ({ id, isDraggable, isComplete, isDragging: isCurrentlyDragging, activeId, isDragAllowed }: GridTileProps) => {
  const isEmpty = id === null;
  const showNotAllowed = isCurrentlyDragging && !isDragAllowed && !isEmpty;
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: id ?? 'empty',
    disabled: isEmpty, // Only disable empty tiles, allow drag to start on others to show red feedback
    animateLayoutChanges: () => false,
  })

  const style = {
    transform: isDragging ? CSS.Transform.toString(transform) : 'none',
    transition: activeId ? 'none' : transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: isEmpty || !isDraggable ? 'not-allowed' : 'grab',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!isEmpty ? { ...attributes, ...listeners } : {})}
      className={`grid-tile-wrapper ${isCurrentlyDragging ? 'dragging' : ''}`}
    >
      <Card
        className={`grid-tile ${isComplete && !isEmpty ? 'complete' : ''} ${isCurrentlyDragging ? 'dragging' : ''} ${showNotAllowed ? 'not-allowed' : ''}`}
        hoverable={!isEmpty && isDraggable && !isComplete && !isCurrentlyDragging}
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: showNotAllowed ? '#f8d7da' : (isEmpty ? '#f5f5f5' : undefined),
          border: showNotAllowed ? '2px solid #dc3545' : (isEmpty ? '2px dashed #d9d9d9' : undefined),
          transition: isCurrentlyDragging ? 'none !important' : 'background-color 0.5s ease, border-color 0.5s ease',
        }}
      >
        {!isEmpty && (
          <div className="grid-tile-content">
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>{id}</h2>
          </div>
        )}
      </Card>
    </div>
  )
}

export default GridTile