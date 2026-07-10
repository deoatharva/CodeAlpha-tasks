import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Pencil,
  Square,
  Circle as CircleIcon,
  Minus,
  Type,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Save,
} from 'lucide-react';
import type { RootState } from '../redux/store';
import { setTool, setColor, setBrushSize } from '../redux/slices/whiteboardSlice';
import { getSocket } from '../hooks/useSocket';
import api from '../services/api';

interface Point {
  x: number;
  y: number;
}

interface DrawingElement {
  id: string;
  tool: string;
  points: Point[];
  color: string;
  brushSize: number;
  text?: string;
}

export const WhiteboardPanel: React.FC<{ roomId: string }> = ({ roomId }) => {
  const dispatch = useDispatch();
  const socket = getSocket();

  const tool = useSelector((state: RootState) => state.whiteboard.tool);
  const color = useSelector((state: RootState) => state.whiteboard.color);
  const brushSize = useSelector((state: RootState) => state.whiteboard.brushSize);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  // Undo / Redo / History states
  const [elements, setElements] = useState<DrawingElement[]>([]);
  const [redoStack, setRedoStack] = useState<DrawingElement[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [textInput, setTextInput] = useState<{ x: number; y: number } | null>(null);
  const [textVal, setTextVal] = useState('');

  // Track active drawing details for current stroke
  const currentElementRef = useRef<DrawingElement | null>(null);

  // Colors presets
  const colors = [
    '#ffffff', // White
    '#94a3b8', // Slate
    '#f87171', // Red
    '#fb923c', // Orange
    '#facc15', // Yellow
    '#4ade80', // Green
    '#60a5fa', // Blue
    '#c084fc', // Purple
    '#f472b6', // Pink
  ];

  // 1. Initialize Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set high-DPI display density support
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const context = canvas.getContext('2d');
    if (!context) return;
    context.scale(2, 2);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    contextRef.current = context;

    // Load saved whiteboard session from database
    loadWhiteboardSession();

    // Resize listener
    const handleResize = () => {
      const currentElements = [...elements];
      const newRect = canvas.getBoundingClientRect();
      canvas.width = newRect.width * 2;
      canvas.height = newRect.height * 2;
      canvas.style.width = `${newRect.width}px`;
      canvas.style.height = `${newRect.height}px`;
      context.scale(2, 2);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      redraw(currentElements);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 2. Setup socket listeners
  useEffect(() => {
    socket.on('whiteboard-draw', (drawData: any) => {
      if (drawData.type === 'full-sync') {
        setElements(drawData.elements);
        redraw(drawData.elements);
      } else if (drawData.type === 'draw-stroke') {
        setElements((prev) => {
          const updated = [...prev, drawData.element];
          redraw(updated);
          return updated;
        });
      }
    });

    socket.on('whiteboard-clear', () => {
      setElements([]);
      setRedoStack([]);
      clearCanvas();
    });

    socket.on('whiteboard-undo', () => {
      setElements((prev) => {
        if (prev.length === 0) return prev;
        const copy = [...prev];
        const undone = copy.pop();
        if (undone) {
          setRedoStack((prevRedo) => [...prevRedo, undone]);
        }
        redraw(copy);
        return copy;
      });
    });

    socket.on('whiteboard-redo', () => {
      setRedoStack((prevRedo) => {
        if (prevRedo.length === 0) return prevRedo;
        const copyRedo = [...prevRedo];
        const redone = copyRedo.pop();
        if (redone) {
          setElements((prevElements) => {
            const updated = [...prevElements, redone];
            redraw(updated);
            return updated;
          });
        }
        return copyRedo;
      });
    });

    return () => {
      socket.off('whiteboard-draw');
      socket.off('whiteboard-clear');
      socket.off('whiteboard-undo');
      socket.off('whiteboard-redo');
    };
  }, [socket]);

  // Load state from API
  const loadWhiteboardSession = async () => {
    try {
      const response = await api.get(`/whiteboard/${roomId}`);
      if (response.data.success && response.data.elements) {
        setElements(response.data.elements);
        redraw(response.data.elements);
      }
    } catch (error) {
      console.error('Failed to load whiteboard:', error);
    }
  };

  // Save state to API
  const saveWhiteboardSession = async (currentElements: DrawingElement[]) => {
    try {
      await api.post('/whiteboard/save', {
        meetingId: roomId,
        elements: currentElements,
      });
    } catch (error) {
      console.error('Failed to save whiteboard to DB:', error);
    }
  };

  // Helper to redraw all elements
  const redraw = (drawList: DrawingElement[]) => {
    clearCanvas();
    const ctx = contextRef.current;
    if (!ctx) return;

    drawList.forEach((el) => {
      ctx.beginPath();
      ctx.strokeStyle = el.color;
      ctx.lineWidth = el.brushSize;
      ctx.fillStyle = el.color;

      if (el.tool === 'pencil' || el.tool === 'eraser') {
        if (el.points.length === 0) return;
        ctx.moveTo(el.points[0].x, el.points[0].y);
        for (let i = 1; i < el.points.length; i++) {
          ctx.lineTo(el.points[i].x, el.points[i].y);
        }
        ctx.stroke();
      } else if (el.tool === 'line') {
        if (el.points.length < 2) return;
        ctx.moveTo(el.points[0].x, el.points[0].y);
        ctx.lineTo(el.points[1].x, el.points[1].y);
        ctx.stroke();
      } else if (el.tool === 'rectangle') {
        if (el.points.length < 2) return;
        const width = el.points[1].x - el.points[0].x;
        const height = el.points[1].y - el.points[0].y;
        ctx.strokeRect(el.points[0].x, el.points[0].y, width, height);
      } else if (el.tool === 'circle') {
        if (el.points.length < 2) return;
        const radius = Math.sqrt(
          Math.pow(el.points[1].x - el.points[0].x, 2) + Math.pow(el.points[1].y - el.points[0].y, 2)
        );
        ctx.arc(el.points[0].x, el.points[0].y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (el.tool === 'text' && el.text) {
        ctx.font = `${el.brushSize * 4 + 12}px sans-serif`;
        ctx.fillText(el.text, el.points[0].x, el.points[0].y);
      }
    });
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Drawing event handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (tool === 'text') {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        setTextInput({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }
      return;
    }

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);

    const newElement: DrawingElement = {
      id: Date.now().toString(),
      tool,
      points: [{ x, y }],
      color: tool === 'eraser' ? '#070a13' : color, // Match blackboard background color for eraser
      brushSize: tool === 'eraser' ? brushSize * 4 : brushSize,
    };

    currentElementRef.current = newElement;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentElementRef.current) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const el = currentElementRef.current;

    if (el.tool === 'pencil' || el.tool === 'eraser') {
      el.points.push({ x, y });
    } else {
      // Shape tools: update the endpoint
      if (el.points.length === 1) {
        el.points.push({ x, y });
      } else {
        el.points[1] = { x, y };
      }
    }

    // Redraw and render preview stroke on local client
    redraw([...elements, el]);
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentElementRef.current) return;
    setIsDrawing(false);

    const finishedElement = currentElementRef.current;
    currentElementRef.current = null;

    const updatedElements = [...elements, finishedElement];
    setElements(updatedElements);
    setRedoStack([]); // Clear redo stack on new stroke

    // Broadcast the finished stroke via socket
    socket.emit('whiteboard-draw', {
      type: 'draw-stroke',
      element: finishedElement,
    });

    // Save to Database
    saveWhiteboardSession(updatedElements);
  };

  // Add text element to stack
  const handleAddText = () => {
    if (!textInput || !textVal) {
      setTextInput(null);
      setTextVal('');
      return;
    }

    const newTextElement: DrawingElement = {
      id: Date.now().toString(),
      tool: 'text',
      points: [textInput],
      color,
      brushSize,
      text: textVal,
    };

    const updated = [...elements, newTextElement];
    setElements(updated);
    setRedoStack([]);
    redraw(updated);

    // Emit and save
    socket.emit('whiteboard-draw', {
      type: 'draw-stroke',
      element: newTextElement,
    });
    saveWhiteboardSession(updated);

    // Reset inputs
    setTextInput(null);
    setTextVal('');
  };

  // Control options: Undo
  const handleUndo = () => {
    if (elements.length === 0) return;
    const copy = [...elements];
    const undone = copy.pop();

    if (undone) {
      setRedoStack((prev) => [...prev, undone]);
    }
    setElements(copy);
    redraw(copy);

    socket.emit('whiteboard-undo');
    saveWhiteboardSession(copy);
  };

  // Control options: Redo
  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const copyRedo = [...redoStack];
    const redone = copyRedo.pop();

    if (redone) {
      const updated = [...elements, redone];
      setElements(updated);
      redraw(updated);
      socket.emit('whiteboard-redo');
      saveWhiteboardSession(updated);
    }
    setRedoStack(copyRedo);
  };

  // Control options: Clear Canvas
  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the whiteboard?')) {
      setElements([]);
      setRedoStack([]);
      clearCanvas();
      socket.emit('whiteboard-clear');
      saveWhiteboardSession([]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-dark-900 border border-slate-800 rounded-2xl overflow-hidden relative">
      {/* Tools bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-dark-800/80 border-b border-slate-800/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-700/30">
          <button
            onClick={() => dispatch(setTool('pencil'))}
            className={`p-2 rounded-lg transition-colors ${
              tool === 'pencil' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
            title="Pencil"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => dispatch(setTool('line'))}
            className={`p-2 rounded-lg transition-colors ${
              tool === 'line' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
            title="Line"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={() => dispatch(setTool('rectangle'))}
            className={`p-2 rounded-lg transition-colors ${
              tool === 'rectangle' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
            title="Rectangle"
          >
            <Square className="w-4 h-4" />
          </button>
          <button
            onClick={() => dispatch(setTool('circle'))}
            className={`p-2 rounded-lg transition-colors ${
              tool === 'circle' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
            title="Circle"
          >
            <CircleIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => dispatch(setTool('text'))}
            className={`p-2 rounded-lg transition-colors ${
              tool === 'text' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
            title="Text Tool"
          >
            <Type className="w-4 h-4" />
          </button>
          <button
            onClick={() => dispatch(setTool('eraser'))}
            className={`p-2 rounded-lg transition-colors ${
              tool === 'eraser' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
            title="Eraser"
          >
            <Eraser className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Color Palette & Stroke Width */}
        <div className="flex items-center gap-4">
          {tool !== 'eraser' && (
            <div className="flex items-center gap-1.5">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => dispatch(setColor(c))}
                  style={{ backgroundColor: c }}
                  className={`w-5 h-5 rounded-full border transition-transform ${
                    color === c ? 'scale-125 border-white ring-2 ring-blue-500/40' : 'border-slate-800 hover:scale-110'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Stroke Width Slider */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Size</span>
            <input
              type="range"
              min="1"
              max="20"
              value={brushSize}
              onChange={(e) => dispatch(setBrushSize(parseInt(e.target.value)))}
              className="w-16 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>

        {/* Undo / Redo / Clear Actions */}
        <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-700/30">
          <button
            onClick={handleUndo}
            disabled={elements.length === 0}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleClear}
            className="p-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
            title="Clear Whiteboard"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas Element */}
      <div className="relative flex-grow bg-dark-900 cursor-crosshair">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="block w-full h-full"
        />

        {/* Inline text entry card */}
        {textInput && (
          <div
            className="absolute p-2.5 bg-dark-800 border border-slate-700 rounded-xl flex items-center gap-2 shadow-2xl z-20"
            style={{ left: textInput.x, top: textInput.y }}
          >
            <input
              type="text"
              placeholder="Enter text..."
              value={textVal}
              onChange={(e) => setTextVal(e.target.value)}
              className="bg-dark-900 border border-slate-700/80 rounded-lg text-slate-100 text-xs px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddText();
              }}
            />
            <button
              onClick={handleAddText}
              className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg p-1.5 text-xs transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
export default WhiteboardPanel;
