import { create } from 'zustand';

type Focus = { readonly typing: boolean; readonly setTyping: (typing: boolean) => void };

/** Focus mode: true while the learner types, so the chrome can fade away. Not persisted. */
export const useFocus = create<Focus>()((set) => ({ typing: false, setTyping: (typing) => set({ typing }) }));
