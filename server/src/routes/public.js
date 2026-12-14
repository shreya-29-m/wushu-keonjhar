import { Router } from 'express';
import { createPublicDataService } from '../services/publicDataService.js';

export function createPublicRouter(publicService = createPublicDataService()) {
  const router = Router();

  const asyncRoute = (handler) => async (req, res, next) => {
    try {
      const payload = await handler(req);
      res.json(payload);
    } catch (err) {
      next(err);
    }
  };

  router.get(
    '/home',
    asyncRoute(() => publicService.getHomeData()),
  );

  router.get(
    '/news',
    asyncRoute((req) =>
      publicService.getNews({
        category: req.query.category,
        month: req.query.month,
        query: req.query.query,
      }),
    ),
  );

  router.get(
    '/events',
    asyncRoute((req) =>
      publicService.getEvents({
        eventType: req.query.eventType,
        ageCategory: req.query.ageCategory,
        query: req.query.query,
      }),
    ),
  );

  router.get(
    '/dojos',
    asyncRoute((req) =>
      publicService.getDojos({
        onlyDojosPage: req.query.onlyDojosPage === 'true',
      }),
    ),
  );

  router.get(
    '/gallery',
    asyncRoute((req) =>
      publicService.getGallery({
        albumId: req.query.albumId,
        mediaType: req.query.mediaType,
      }),
    ),
  );

  router.get(
    '/achievements',
    asyncRoute((req) =>
      publicService.getAchievements({
        tier: req.query.tier,
        ageCategory: req.query.ageCategory,
      }),
    ),
  );

  router.get(
    '/members',
    asyncRoute((req) =>
      publicService.getMembers({
        roleCategory: req.query.roleCategory,
      }),
    ),
  );

  router.get(
    '/faqs',
    asyncRoute((req) =>
      publicService.getFaqs({
        topic: req.query.topic,
        query: req.query.query,
      }),
    ),
  );

  router.get(
    '/sponsors',
    asyncRoute(() => publicService.getSponsors()),
  );

  return router;
}
