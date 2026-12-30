import mongoose from 'mongoose';
import { CMS_FIELD_LIMITS } from '../utils/fieldLimits.js';

const LIMITS = CMS_FIELD_LIMITS.achievements;

const achievementSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    athleteName: { type: String, required: true, trim: true, maxlength: LIMITS.athleteName },
    ageCategory: { type: String, required: true, trim: true },
    competitionLevel: { type: String, required: true, trim: true },
    medalWon: { type: String, required: true, trim: true },
    eventChampionshipName: { type: String, required: true, trim: true, maxlength: LIMITS.eventChampionshipName },
    medalLine: { type: String, default: '', trim: true },
    achievementSummary: { type: String, required: true, trim: true, maxlength: LIMITS.achievementSummary },
    athletePhoto: { type: String, required: true, trim: true },
    athleteAlt: { type: String, default: '', trim: true },
    secondaryAccent: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Achievement = mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);

export default Achievement;
