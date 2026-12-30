import http from 'node:http';

export function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}`,
        close: () => server.close(),
      });
    });
  });
}

export function createMemoryCollectionStore(initial = []) {
  const items = initial.map((item) => ({ ...item }));
  return {
    list: async () => [...items],
    findById: async (id) => items.find((i) => i.id === id) || null,
    create: async (payload) => {
      items.push(payload);
      return payload;
    },
    updateById: async (id, payload) => {
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], ...payload, id };
      return items[idx];
    },
    setVisibility: async (id, isVisible) => {
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      items[idx] = { ...items[idx], isVisible };
      return items[idx];
    },
    deleteById: async (id) => {
      const idx = items.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      const [removed] = items.splice(idx, 1);
      return removed;
    },
  };
}
