const express = require("express");
const Task = require("../models/Task");
const Project = require("../models/Project");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

const fail = (res, status, message) => res.status(status).json({ message });

const handle = (fn) => async (req, res) => {
    try {
        await fn(req, res);
    } catch (error) {
        console.error("TASK ERROR:", error.message);
        fail(res, 400, "Task request failed");
    }
};

const same = (a, b) => String(a) === String(b);

// Only these fields can be saved by the leader
const pick = (body, fields) =>
    Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const LEADER_FIELDS = ["title", "description", "priority", "category", "dueDate", "assignedTo"];

const canAssign = (project, userId) =>
    !userId || project.members.some((member) => same(member, userId));

const myProject = (projectId, userId) =>
    Project.findOne({ _id: projectId, $or: [{ leader: userId }, { members: userId }] });

// All tasks from all my projects
router.get("/", handle(async (req, res) => {
    const projects = await Project.find({
        $or: [{ leader: req.user.id }, { members: req.user.id }]
    }).select("_id");

    res.json(await Task.find({ project: { $in: projects.map((p) => p._id) } }).sort({ localId: 1 }));
}));

// Create a task (leader only)
router.post("/", handle(async (req, res) => {
    const project = await myProject(req.body.projectId, req.user.id);
    if (!project || !same(project.leader, req.user.id)) {
        return fail(res, 403, "Only the project leader can create tasks");
    }
    if (!canAssign(project, req.body.assignedTo)) return fail(res, 400, "Not a project member");

    const task = await Task.create({
        ...pick(req.body, LEADER_FIELDS),
        localId: req.body.localId,
        project: project._id,
        createdBy: req.user.id
    });
    res.status(201).json(task);
}));

// Leader edits details. The assigned member changes the status.
router.put("/:projectId/:localId", handle(async (req, res) => {
    const project = await myProject(req.params.projectId, req.user.id);
    if (!project) return fail(res, 404, "Project not found");

    const task = await Task.findOne({ project: project._id, localId: req.params.localId });
    if (!task) return fail(res, 404, "Task not found");

    if (same(project.leader, req.user.id)) {
        // Keeping the old assignee is allowed, even if that person was removed
        const changed = !same(req.body.assignedTo, task.assignedTo);
        if (changed && !canAssign(project, req.body.assignedTo)) {
            return fail(res, 400, "Not a project member");
        }
        task.set(pick(req.body, LEADER_FIELDS));
    } else if (same(task.assignedTo, req.user.id)) {
        if (task.status === "Done") return fail(res, 400, "A completed task cannot be changed");
        task.set(pick(req.body, ["status", "completedAt"]));
    } else {
        return fail(res, 403, "This task is not assigned to you");
    }

    await task.save();
    res.json(task);
}));

// Delete a task (leader only)
router.delete("/:projectId/:localId", handle(async (req, res) => {
    const project = await myProject(req.params.projectId, req.user.id);
    if (!project || !same(project.leader, req.user.id)) {
        return fail(res, 403, "Only the project leader can delete tasks");
    }

    await Task.deleteOne({ project: project._id, localId: req.params.localId });
    res.json({ message: "Task deleted" });
}));

module.exports = router;