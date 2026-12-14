import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    athleteName: { type: String, required: true, trim: true, maxlength: 120 },
    ageCategory: { type: String, required: true, enum: ['Sub-Junior', 'Junior', 'Senior'] },
    competitionLevel: { type: String, required: true, enum: ['International', 'National', 'State'] },
    medalWon: { type: String, required: true, enum: ['Gold', 'Silver', 'Bronze'] },
    eventChampionshipName: { type: String, required: true, trim: true, maxlength: 160 },
    medalLine: { type: String, default: '', trim: true },
    achievementSummary: { type: String, required: true, trim: true, maxlength: 500 },
    athletePhoto: { type: String, required: true, trim: true },
    athleteAlt: { type: String, default: '', trim: true },
    secondaryAccent: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Achievement = mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);

export default Achievement;
