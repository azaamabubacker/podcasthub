'use client';

import { useCallback, useReducer } from 'react';
import { STUDIOS } from '@/data/studios';
import { nextPhoto } from '@/lib/studios/photos';

export interface StudioState {
  index: number;
  photo: number;
  playing: boolean;
  videoError: boolean;
}

type Action =
  | { type: 'select'; index: number }
  | { type: 'step'; dir: 1 | -1 }
  | { type: 'photo'; photo: number }
  | { type: 'togglePlay' }
  | { type: 'videoError' };

function reducer(s: StudioState, a: Action): StudioState {
  switch (a.type) {
    case 'select':
      return a.index === s.index ? s : { index: a.index, photo: 0, playing: false, videoError: false };
    case 'step':
      return { ...s, photo: nextPhoto(s.photo, STUDIOS[s.index].images.length, a.dir), playing: false };
    case 'photo':
      return { ...s, photo: a.photo, playing: false };
    case 'togglePlay':
      return { ...s, playing: !s.playing, videoError: false };
    case 'videoError':
      return { ...s, playing: false, videoError: true };
  }
}

export function pathFor(index: number): string {
  return index === 0 ? '/studios' : `/studios/${STUDIOS[index].slug}`;
}

export function useStudioState(initialIndex: number) {
  const [state, dispatch] = useReducer(reducer, { index: initialIndex, photo: 0, playing: false, videoError: false });
  const select = useCallback((index: number) => {
    dispatch({ type: 'select', index });
    window.history.replaceState(window.history.state, '', pathFor(index));
  }, []);
  return {
    ...state,
    select,
    step: useCallback((dir: 1 | -1) => dispatch({ type: 'step', dir }), []),
    setPhoto: useCallback((photo: number) => dispatch({ type: 'photo', photo }), []),
    togglePlay: useCallback(() => dispatch({ type: 'togglePlay' }), []),
    onVideoError: useCallback(() => dispatch({ type: 'videoError' }), []),
  };
}
