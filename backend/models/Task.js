const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
    {
        project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
        localId: { type: Number, required: true }, // the id used by the React app
        title: { type: String, required: true, trim: true },
        description: { type: String, default: "" },
        status: { type: String, enum: ["To Do", "In Progress", "Done"], default: "To Do" },
        priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
        category: { type: String, default: "General" },
        dueDate: { type: String, default: "" }, // YYYY-MM-DD
        assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        completedAt: { type: String },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);