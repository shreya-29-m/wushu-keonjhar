import mongoose from 'mongoose';

const { Schema } = mongoose;

const memberSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    roleCategory: {
      type: String,
      required: true,
      enum: ['Executive Board', 'Head Coaches', 'Referees & Judges'],
    },
    officialTitle: { type: String, required: true, trim: true, maxlength: 120 },
    reportsToMember: { type: Schema.Types.ObjectId, ref: 'Member', default: null },
    reportsTo: { type: String, default: null },
    dojoRef: { type: Schema.Types.ObjectId, ref: 'Dojo', default: null },
    assignedDojo: { type: String, default: null },
    shortBio: { type: String, required: true, trim: true, maxlength: 500 },
    profilePhoto: { type: String, required: true, trim: true },
    profilePhotoAlt: { type: String, default: '', trim: true, maxlength: 160 },
    isCertifiedCoach: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const Member = mongoose.models.Member || mongoose.model('Member', memberSchema);

export default Member;
