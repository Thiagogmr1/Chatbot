// stores/SocketStore.ts
import { makeAutoObservable } from "mobx";

class SocketStore {
  isReady = false;

  constructor() {
    makeAutoObservable(this);
  }

  setReady(value: boolean) {
    this.isReady = value;
  }
}

export const socketStore = new SocketStore();
