import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type DrawingTool = 'pencil' | 'eraser' | 'rectangle' | 'circle' | 'line' | 'text';

interface WhiteboardState {
  tool: DrawingTool;
  color: string;
  brushSize: number;
}

const initialState: WhiteboardState = {
  tool: 'pencil',
  color: '#ffffff', // Default white stroke for dark background whiteboard
  brushSize: 4,
};

const whiteboardSlice = createSlice({
  name: 'whiteboard',
  initialState,
  reducers: {
    setTool: (state, action: PayloadAction<DrawingTool>) => {
      state.tool = action.payload;
    },
    setColor: (state, action: PayloadAction<string>) => {
      state.color = action.payload;
    },
    setBrushSize: (state, action: PayloadAction<number>) => {
      state.brushSize = action.payload;
    },
    resetWhiteboardConfig: (state) => {
      state.tool = 'pencil';
      state.color = '#ffffff';
      state.brushSize = 4;
    },
  },
});

export const { setTool, setColor, setBrushSize, resetWhiteboardConfig } = whiteboardSlice.actions;
export default whiteboardSlice.reducer;
