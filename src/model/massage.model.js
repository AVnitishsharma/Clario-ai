import mongoose from "mongoose";

const massageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      required: [true, "Title is required"]
    },
    description: {
      type: String,
      trim: true,
      required: [true, "Description is required"]
    }
  },
  {
    timestamps: true
  }
);

const massageModel = mongoose.model("Massage", massageSchema);
export default massageModel;