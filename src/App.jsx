/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  LogOut,
  Loader2,
  User as UserIcon,
  Lock,
  ClipboardList,
  AlertCircle,
  PenTool,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const App = () => {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ email: "", password: "" });

  // Task Management State
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 1. Initial Load
  useEffect(() => {
    const token = localStorage.getItem("token");
    const email = localStorage.getItem("userEmail");
    if (token) {
      setIsLoggedIn(true);
      setUserEmail(email || "");
      loadTasks();
    }
  }, []);

  // 2. Simulated Backend
  const loadTasks = () => {
    setLoading(true);
    setTimeout(() => {
      const saved = JSON.parse(localStorage.getItem("private_tasks") || "[]");
      setTasks(saved);
      setLoading(false);
    }, 600);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    setTimeout(() => {
      if (authForm.password.length < 6) {
        setError("Secret must be at least 6 characters.");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", "personal_token");
      localStorage.setItem("userEmail", authForm.email);
      setIsLoggedIn(true);
      setUserEmail(authForm.email);
      loadTasks();
      setLoading(false);
    }, 800);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    setIsLoggedIn(false);
    setTasks([]);
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask = {
      id: Date.now().toString(),
      title: newTaskTitle,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const updated = [newTask, ...tasks];
    setTasks(updated);
    localStorage.setItem("private_tasks", JSON.stringify(updated));
    setNewTaskTitle("");
  };

  const toggleTask = (id) => {
    const updated = tasks.map((t) =>
      t.id === id
        ? { ...t, status: t.status === "Pending" ? "Completed" : "Pending" }
        : t,
    );
    setTasks(updated);
    localStorage.setItem("private_tasks", JSON.stringify(updated));
  };

  const deleteTask = (id) => {
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    localStorage.setItem("private_tasks", JSON.stringify(updated));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.4 } },
  };

  // --- Auth View ---
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 sm:p-12 bg-slate-50">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="w-full max-w-md bg-white p-10 rounded-3xl shadow-sm border border-slate-200"
        >
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-6 shadow-lg shadow-blue-100">
              <PenTool className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              TaskFlow
            </h1>
            <p className="text-slate-500 mt-2 font-medium">
              Safe and simple task management.
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="relative">
              <input
                type="email"
                required
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-400 font-medium"
                placeholder="Email address"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
              />
            </div>

            <div className="relative">
              <input
                type="password"
                required
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all placeholder:text-slate-400 font-medium"
                placeholder="Password"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
              />
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-4 py-3 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4" /> {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : authMode === "login" ? (
                "Sign In"
              ) : (
                "Sign Up"
              )}
            </button>
          </form>

          <button
            onClick={() =>
              setAuthMode(authMode === "login" ? "signup" : "login")
            }
            className="w-full mt-8 text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors"
          >
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}
          </button>
        </motion.div>
      </div>
    );
  }

  // --- Dashboard View ---
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-1.5 rounded-lg shadow-md">
              <PenTool className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">
              TaskFlow
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <header className="mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-1">
            My Tasks
          </h2>
          <p className="text-slate-500 font-medium">
            Keep track of your daily work.
          </p>
        </header>

        <form onSubmit={addTask} className="mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 px-5 py-4 bg-white border border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all text-lg font-medium shadow-sm"
              placeholder="What's on your mind?"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-2xl shadow-lg shadow-blue-100 transition-all font-bold"
            >
              Add
            </button>
          </div>
        </form>

        <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            {loading ? (
              <motion.div key="loading" className="py-24 flex justify-center">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              </motion.div>
            ) : tasks.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-24 text-center"
              >
                <ClipboardList className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                <p className="text-slate-400 font-bold">
                  No tasks found. Add one above.
                </p>
              </motion.div>
            ) : (
              <div className="divide-y divide-slate-100 px-2 lg:px-4">
                {tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-4 group p-5 hover:bg-slate-50 transition-all rounded-xl"
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`shrink-0 transition-colors ${task.status === "Completed" ? "text-blue-500" : "text-slate-200 hover:text-blue-400"}`}
                    >
                      {task.status === "Completed" ? (
                        <CheckCircle2 className="w-7 h-7" />
                      ) : (
                        <Circle className="w-7 h-7" />
                      )}
                    </button>

                    <span
                      className={`flex-1 text-lg font-medium transition-all ${task.status === "Completed" ? "line-through text-slate-300" : "text-slate-700"}`}
                    >
                      {task.title}
                    </span>

                    <button
                      onClick={() => deleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-red-500 transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="max-w-4xl mx-auto px-6 mt-12 pb-12 pt-8 border-t border-slate-200 flex justify-between items-center">
        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
          &copy; {new Date().getFullYear()} TaskFlow
        </span>
        <div className="flex gap-4">
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
            Active System
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
