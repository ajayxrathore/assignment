import fs from "fs";

class MinHeap {
  constructor() {
    this.heap = [];
  }

  insert(item) {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  bubbleUp(index) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);

      if (this.heap[parent].priority <= this.heap[index].priority) {
        break;
      }

      [this.heap[parent], this.heap[index]] = [
        this.heap[index],
        this.heap[parent],
      ];

      index = parent;
    }
  }

  peek() {
    return this.heap.length === 0 ? null : this.heap[0];
  }

  extract() {
    if (this.heap.length === 0) {
      return null;
    }

    const result = this.heap[0];
    const last = this.heap.pop();

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.bubbleDown(0);
    }

    return result;
  }

  bubbleDown(index) {
    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let smallest = index;

      if (
        left < this.heap.length &&
        this.heap[left].priority < this.heap[smallest].priority
      ) {
        smallest = left;
      }

      if (
        right < this.heap.length &&
        this.heap[right].priority < this.heap[smallest].priority
      ) {
        smallest = right;
      }

      if (smallest === index) {
        break;
      }

      [this.heap[index], this.heap[smallest]] = [
        this.heap[smallest],
        this.heap[index],
      ];

      index = smallest;
    }
  }
}

class MaxHeap {
  constructor() {
    this.heap = [];
  }

  insert(item) {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  bubbleUp(index) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);

      if (this.heap[parent].priority >= this.heap[index].priority) {
        break;
      }

      [this.heap[parent], this.heap[index]] = [
        this.heap[index],
        this.heap[parent],
      ];

      index = parent;
    }
  }

  peek() {
    return this.heap.length === 0 ? null : this.heap[0];
  }

  extract() {
    if (this.heap.length === 0) {
      return null;
    }

    const result = this.heap[0];
    const last = this.heap.pop();

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.bubbleDown(0);
    }

    return result;
  }

  bubbleDown(index) {
    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let largest = index;

      if (
        left < this.heap.length &&
        this.heap[left].priority > this.heap[largest].priority
      ) {
        largest = left;
      }

      if (
        right < this.heap.length &&
        this.heap[right].priority > this.heap[largest].priority
      ) {
        largest = right;
      }

      if (largest === index) {
        break;
      }

      [this.heap[index], this.heap[largest]] = [
        this.heap[largest],
        this.heap[index],
      ];

      index = largest;
    }
  }
}

class PriorityQueue {
  constructor(filePath = "./priority_queue.json") {
    this.filePath = filePath;

    this.items = new Map();
    this.minHeap = new MinHeap();
    this.maxHeap = new MaxHeap();

    this.nextId = 1;

    this.load();
  }

  insert(value, priority) {
    const id = this.nextId++;

    const item = {
      id,
      value,
      priority,
    };

    this.items.set(id, item);

    this.minHeap.insert(item);
    this.maxHeap.insert(item);

    this.save();

    return id;
  }

  peek() {
    this.cleanTop(this.minHeap);

    const item = this.minHeap.peek();

    return item ? { ...item } : null;
  }

  extract_min() {
    this.cleanTop(this.minHeap);

    const item = this.minHeap.extract();

    if (!item) {
      return null;
    }

    this.items.delete(item.id);

    this.save();

    return item;
  }

  extract_max() {
    this.cleanTop(this.maxHeap);

    const item = this.maxHeap.extract();

    if (!item) {
      return null;
    }

    this.items.delete(item.id);

    this.save();

    return item;
  }

  update(id, newPriority) {
    const item = this.items.get(id);

    if (!item) {
      return false;
    }

    item.priority = newPriority;

    this.minHeap.insert(item);
    this.maxHeap.insert(item);

    this.save();

    return true;
  }

  delete(id) {
    if (!this.items.has(id)) {
      return false;
    }

    this.items.delete(id);

    this.save();

    return true;
  }

  is_empty() {
    return this.items.size === 0;
  }

  cleanTop(heap) {
    while (heap.peek()) {
      const heapItem = heap.peek();
      const currentItem = this.items.get(heapItem.id);

      if (!currentItem) {
        heap.extract();
        continue;
      }

      if (currentItem.priority !== heapItem.priority) {
        heap.extract();
        continue;
      }

      break;
    }
  }

  save() {
    const data = {
      nextId: this.nextId,
      items: Array.from(this.items.values()),
    };

    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  load() {
    if (!fs.existsSync(this.filePath)) {
      return;
    }

    try {
      const data = JSON.parse(fs.readFileSync(this.filePath, "utf8"));

      this.nextId = data.nextId || 1;

      for (const item of data.items || []) {
        this.items.set(item.id, item);

        this.minHeap.insert(item);
        this.maxHeap.insert(item);
      }
    } catch (error) {
      throw new Error(`Could not load priority queue: ${error.message}`);
    }
  }
}

export default PriorityQueue;
