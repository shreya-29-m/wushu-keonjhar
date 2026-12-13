# Known Issues

1. M1-T5 client routing is not implemented; the roadmap calls for `react-router-dom` and subpage breadcrumb chrome.
2. Contact submission is only local UI feedback; it does not send or store an inquiry.
3. The server exits when `MONGODB_URI` is absent, making local health verification dependent on external setup.
4. The server package has no automated tests and its `test` script intentionally fails.
5. The older `project_context_handover_memory.md` describes a different standalone HTML workspace and must not be treated as current implementation truth.
