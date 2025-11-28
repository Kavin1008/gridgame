import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  arraySwap,
} from "@dnd-kit/sortable";
import GridTile from "../gridTile/GridTile";
import "./gridLayout.css";

// Fisher-Yates shuffle algorithm to randomize array
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const getRandomizedItems = (): (number | null)[] => {
  const numbers: (number | null)[] = Array.from(
    { length: 15 },
    (_, index) => index + 1
  );
  numbers.push(null);
  const shuffled = shuffleArray(numbers);
  return shuffled;
};


const GridLayout = () => {
  const [items, setItems] = useState(getRandomizedItems);
  const [isAllowed, setIsAllowed] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [activeId, setActiveId] = useState<string | number | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );


  const isNexttoEmpty = (id: number | string | null): boolean => {
    if (id === 'empty' || id === null) {
      return false;
    }

    const tileId = id as number;
    const tileIndex = items.findIndex((item) => item === tileId);
    const emptyIndex = items.findIndex((item) => item === null);

    if (tileIndex === -1 || emptyIndex === -1) {
      return false;
    }

    const row1 = Math.floor(tileIndex / 4);
    const col1 = tileIndex % 4;
    const row2 = Math.floor(emptyIndex / 4);
    const col2 = emptyIndex % 4;

    const isHorizontalNeighbor = row1 === row2 && Math.abs(col1 - col2) === 1;
    const isVerticalNeighbor = col1 === col2 && Math.abs(row1 - row2) === 1;

    return isHorizontalNeighbor || isVerticalNeighbor;
  };

  const isTileDraggable = (id: number | null): boolean => {
    return isNexttoEmpty(id);
  };

  const checkIfComplete = (items: (number | null)[]): boolean => {
    for (let i = 0; i < 15; i++) {
      if (items[i] !== i + 1) {
        return false;
      }
    }
    return items[15] === null || items[0] === null;
  };

  useEffect(() => {
    if (checkIfComplete(items)) {
      setIsComplete(true);
    } else {
      setIsComplete(false);
    }
  }, [items]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
    const { active } = event;

    if (active.id === 'empty') {
      setIsAllowed(false);
      return;
    }

    const isNextToEmpty = isNexttoEmpty(active.id);
    setIsAllowed(isNextToEmpty);
  };

  const handleDragEnd = (event: DragEndEvent, isAllowed: boolean) => {
    if (!isAllowed) {
      setActiveId(null);
      return;
    }

    const { active, over } = event;

    if (over && active.id !== over.id && over.id === "empty") {
      setItems((items) => {
        const activeValue = active.id === "empty" ? null : (active.id as number);
        const overValue = over.id === "empty" ? null : (over.id as number);

        const oldIndex = items.findIndex((item) => item === activeValue);
        const newIndex = items.findIndex((item) => item === overValue);

        if (oldIndex !== -1 && newIndex !== -1) {
          return arraySwap(items, oldIndex, newIndex);
        }
        return items;
      });
    }
    
    setActiveId(null);
  };

  return (
    <>
      <div>
        <h1>Shuffle Game</h1>
        <button onClick={() => setItems(getRandomizedItems())}>
          Refresh Tiles
        </button>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={(e) => handleDragEnd(e, isAllowed)}
      >
        <SortableContext
          items={items.map((id) => id ?? "empty")}
        >
          <div className={`grid-container ${activeId ? 'dragging-active' : ''}`}>
            {items.map((id, index) => (
              <GridTile 
                key={id ?? `empty-${index}`} 
                id={id} 
                isDraggable={isTileDraggable(id)}
                isComplete={isComplete}
                isDragging={activeId === (id ?? 'empty')}
                activeId={activeId}
                isDragAllowed={isAllowed && activeId === (id ?? 'empty')}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </>
  );
};

export default GridLayout;
