import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Clock,
  Calendar,
  Users,
  BookOpen,
  User,
  MapPin,
  RotateCcw,
  Printer,
  Download,
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  Save,
  AlertTriangle,
  CheckCircle,
  Sun,
  Moon,
  GraduationCap,
  Building,
  Layers,
  ChevronRight,
  TrendingUp,
  Sliders,
  Sparkle,
  LogOut,
  Lock
} from "lucide-react";
import { Course, Section, PeriodDetail, SectionSchedule, TimetableSlot, GeneratorReport } from "./types";
import { autoGenerateLocal, calculateReportStatistics } from "./utils/scheduler";
import collegeLogo from "./assets/images/college_logo_1781770431739.jpg";

// Initial preset sections and courses to boot up immediately
const DAYS_OF_WEEK_5 = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const DAYS_OF_WEEK_6 = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const DEFAULT_PERIODS: PeriodDetail[] = [
  { periodNumber: 1, label: "Period 1", type: "class", startTime: "08:30", endTime: "09:20" },
  { periodNumber: 2, label: "Period 2", type: "class", startTime: "09:20", endTime: "10:10" },
  { periodNumber: 3, label: "Tea Break", type: "break", startTime: "10:10", endTime: "10:30" },
  { periodNumber: 4, label: "Period 3", type: "class", startTime: "10:30", endTime: "11:20" },
  { periodNumber: 5, label: "Period 4", type: "class", startTime: "11:20", endTime: "12:10" },
  { periodNumber: 6, label: "Lunch Break", type: "break", startTime: "12:10", endTime: "13:10" },
  { periodNumber: 7, label: "Period 5", type: "class", startTime: "13:10", endTime: "14:00" },
  { periodNumber: 8, label: "Period 6", type: "class", startTime: "14:00", endTime: "14:50" },
  { periodNumber: 9, label: "Period 7", type: "class", startTime: "14:50", endTime: "15:40" },
];

const DEMO_SECTIONS: Section[] = [
  {
    id: "sec-1",
    name: "Year II - ICT (Section A)",
    courses: [
      { id: "c1-a", name: "Data Communication", instructor: "Dr. Paulose K.", room: "Room 102", type: "Theory", weeklyPeriods: 4, color: "sky" },
      { id: "c2-a", name: "Integrate to Database", instructor: "Prof. Lissy Thomas", room: "Room 102", type: "Theory", weeklyPeriods: 4, color: "blue" },
      { id: "c3-a", name: "Web Programming Lab", instructor: "Mrs. Shahna M.", room: "ICT Lab A", type: "Practical/Lab", weeklyPeriods: 4, color: "indigo" },
      { id: "c4-a", name: "Python Programming", instructor: "Mr. Shibu K. S.", room: "Room 102", type: "Theory", weeklyPeriods: 3, color: "cyan" },
      { id: "c5-a", name: "Embedded Systems Lab", instructor: "Mr. Jijo Mathew", room: "Microcontroller Lab", type: "Practical/Lab", weeklyPeriods: 4, color: "violet" },
      { id: "c6-a", name: "Mathematics III", instructor: "Prof. Susan Gomez", room: "Room 202", type: "Theory", weeklyPeriods: 4, color: "amber" },
    ],
  },
  {
    id: "sec-2",
    name: "Year III - ICT (Section B)",
    courses: [
      { id: "c1-b", name: "Cloud Computing", instructor: "Mrs. Geethu Lal", room: "Room 104", type: "Theory", weeklyPeriods: 3, color: "teal" },
      { id: "c2-b", name: "Determine Maintenance strategy", instructor: "Prof. Lissy Thomas", room: "Room 104", type: "Theory", weeklyPeriods: 4, color: "blue" },
      { id: "c3-b", name: "Network Engineering Lab", instructor: "Dr. Paulose K.", room: "Networking Lab", type: "Practical/Lab", weeklyPeriods: 4, color: "emerald" },
      { id: "c4-b", name: "Python Programming", instructor: "Mr. Shibu K. S.", room: "Room 110", type: "Theory", weeklyPeriods: 3, color: "cyan" },
      { id: "c5-b", name: "Mobile Applications Lab", instructor: "Mrs. Shahna M.", room: "ICT Lab A", type: "Practical/Lab", weeklyPeriods: 4, color: "indigo" },
      { id: "c6-b", name: "Entrepreneurship Unit", instructor: "Mr. Rajesh Kumar", room: "Room 104", type: "Theory", weeklyPeriods: 4, color: "orange" },
    ],
  },
];

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Authentication states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loginUser, setLoginUser] = useState<{ username: string; role: 'admin' | 'faculty' | 'student'; fullName: string; filterValue?: string } | null>(null);
  const [loginUsername, setLoginUsername] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [showInstructorOnlyFilter, setShowInstructorOnlyFilter] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);

  const handlePresetLogin = (role: 'admin' | 'faculty' | 'student') => {
    if (role === 'admin') {
      setLoginUser({ username: "ICT", role: "admin", fullName: "ICT Administrator (Head of Dept)" });
      setIsLoggedIn(true);
    } else if (role === 'faculty') {
      setLoginUser({ username: "paulose", role: "faculty", fullName: "Prof. Lissy Thomas (Database Instructor)", filterValue: "Prof. Lissy Thomas" });
      setIsLoggedIn(true);
      setShowInstructorOnlyFilter(true);
    } else {
      setLoginUser({ username: "student", role: "student", fullName: "Fahad Ahmed (Student Rep, Section A)" });
      setIsLoggedIn(true);
      setShowInstructorOnlyFilter(false);
    }
    setLoginError(null);
  };

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUser = loginUsername.trim();
    if (!trimmedUser) {
      setLoginError("Please enter your username.");
      return;
    }
    if (!loginPassword) {
      setLoginError("Please enter your database / administration key.");
      return;
    }

    if (trimmedUser === "ICT" && loginPassword === "12345678") {
      setLoginUser({ username: "ICT", role: "admin", fullName: "ICT Administrator (Head of Dept)" });
      setIsLoggedIn(true);
      setLoginError(null);
    } else if (trimmedUser.toLowerCase() === "ict" && loginPassword === "12345678") {
      setLoginUser({ username: "ICT", role: "admin", fullName: "ICT Administrator (Head of Dept)" });
      setIsLoggedIn(true);
      setLoginError(null);
    } else {
      setLoginError("Access Denied: Invalid combination. Enter Username: ICT & Password: 12345678.");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginUser(null);
    setLoginUsername("");
    setLoginPassword("");
    setShowInstructorOnlyFilter(false);
  };

  // Time-Clock state
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Input States
  const [academicYear, setAcademicYear] = useState<string>("2026-2027");
  const [semester, setSemester] = useState<string>("V");
  const [department, setDepartment] = useState<string>("Department of ICT");
  const [daysPerWeek, setDaysPerWeek] = useState<number>(5);
  const [periodsCount, setPeriodsCount] = useState<number>(9);
  
  // Custom period detail configurations
  const [periodsList, setPeriodsList] = useState<PeriodDetail[]>(DEFAULT_PERIODS);

  // Core schedules and sections state
  const [sections, setSections] = useState<Section[]>(DEMO_SECTIONS);
  const [activeSectionId, setActiveSectionId] = useState<string>("sec-1");
  const [masterSchedules, setMasterSchedules] = useState<SectionSchedule[]>([]);
  const [report, setReport] = useState<GeneratorReport>({
    conflictsFound: 0,
    distributionScore: 100,
    conflictsList: [],
    notes: "Configure academic details, customize courses, and click Generate to start."
  });

  // Modal / Editor helper states
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isAiMode, setIsAiMode] = useState<boolean>(false);
  const [aiCustomInstruction, setAiCustomInstruction] = useState<string>("");
  const [aiError, setAiError] = useState<string | null>(null);

  // Course addition form helper states
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseInstructor, setNewCourseInstructor] = useState("");
  const [newCourseRoom, setNewCourseRoom] = useState("");
  const [newCourseType, setNewCourseType] = useState<"Theory" | "Practical/Lab">("Theory");
  const [newCoursePeriods, setNewCoursePeriods] = useState<number>(4);
  const [newCourseColor, setNewCourseColor] = useState<string>("blue");

  // Selection state for drag/swap cells
  const [selectedSwapCell, setSelectedSwapCell] = useState<{
    sectionId: string;
    dayName: string;
    periodNumber: number;
    courseId: string | null;
  } | null>(null);

  // Load Clock in real time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync state initially
  useEffect(() => {
    // Generate an initial valid template local solve on startup
    handleLocalGen();
  }, []);

  // Update periodsList if periodsCount input changes
  const handlePeriodsCountChange = (val: number) => {
    setPeriodsCount(val);
    const updated = DEFAULT_PERIODS.slice(0, val);
    setPeriodsList(updated);
  };

  // Add a brand new Section
  const handleAddSection = () => {
    const nextId = `sec-${Date.now()}`;
    const newSec: Section = {
      id: nextId,
      name: `Year I - ICT (Section ${String.fromCharCode(65 + sections.length)})`,
      courses: []
    };
    setSections([...sections, newSec]);
    setActiveSectionId(nextId);
  };

  // Delete a Section
  const handleDeleteSection = (id: string) => {
    if (sections.length <= 1) return;
    const filtered = sections.filter(s => s.id !== id);
    setSections(filtered);
    if (activeSectionId === id) {
      setActiveSectionId(filtered[0].id);
    }
  };

  // Rename a Sec
  const handleRenameSection = (id: string, newName: string) => {
    setSections(sections.map(s => s.id === id ? { ...s, name: newName } : s));
  };

  // Add course to active section
  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName || !newCourseInstructor || !newCourseRoom) return;

    const courseItem: Course = {
      id: `crs-${Date.now()}`,
      name: newCourseName,
      instructor: newCourseInstructor,
      room: newCourseRoom,
      type: newCourseType,
      weeklyPeriods: Number(newCoursePeriods),
      color: newCourseColor
    };

    setSections(sections.map(s => {
      if (s.id === activeSectionId) {
        return {
          ...s,
          courses: [...s.courses, courseItem]
        };
      }
      return s;
    }));

    // Reset Inputs
    setNewCourseName("");
    setNewCourseInstructor("");
    setNewCourseRoom("");
    setNewCoursePeriods(4);
  };

  // Remove course from active section
  const handleRemoveCourse = (sectionId: string, courseId: string) => {
    setSections(sections.map(s => {
      if (s.id === sectionId) {
        return {
          ...s,
          courses: s.courses.filter(c => c.id !== courseId)
        };
      }
      return s;
    }));
  };

  // Local solve
  const handleLocalGen = () => {
    setIsGenerating(true);
    setIsAiMode(false);
    setAiError(null);
    setSelectedSwapCell(null);

    // Simulate standard compiler speed analytics
    setTimeout(() => {
      const result = autoGenerateLocal(sections, daysPerWeek, periodsList);
      setMasterSchedules(result.schedules);
      setReport(result.report);
      setIsGenerating(false);
    }, 450);
  };

  // Gemini solve
  const handleAiGen = async () => {
    setIsGenerating(true);
    setIsAiMode(true);
    setAiError(null);
    setSelectedSwapCell(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          academicYear,
          semester,
          department,
          sections,
          daysPerWeek,
          periodsPerDay: periodsCount,
          periodDetails: periodsList,
          customConstraints: aiCustomInstruction
        }),
      });

      if (!response.ok) {
        const errDetails = await response.json();
        throw new Error(errDetails.error || "Internal Server Error");
      }

      const result = await response.json();

      if (result.success && result.schedules) {
        // Map backend returned sections structure into our frontend structural model
        const parsedSchedules: SectionSchedule[] = result.schedules.map((backendSec: any) => {
          // Find matching original section ID
          const matchedSec = sections.find(s => s.name === backendSec.sectionName) || sections[0];
          return {
            sectionId: matchedSec.id,
            sectionName: backendSec.sectionName,
            days: backendSec.days.map((backendDay: any) => ({
              dayName: backendDay.dayName,
              slots: backendDay.slots.map((backendSlot: any) => ({
                periodNumber: backendSlot.periodNumber,
                periodType: backendSlot.periodType,
                label: backendSlot.label,
                courseId: backendSlot.courseId || null,
                courseName: backendSlot.courseName || null,
                instructor: backendSlot.instructor || null,
                room: backendSlot.room || null,
                dayName: backendDay.dayName
              }))
            }))
          };
        });

        setMasterSchedules(parsedSchedules);
        
        // Re-calculate conflict statistics of the returned AI schedules in real-time
        const conflictsList: string[] = [];
        const auditorReport = calculateReportStatistics(parsedSchedules, conflictsList);
        
        setReport({
          conflictsFound: auditorReport.conflictsFound,
          distributionScore: auditorReport.distributionScore,
          conflictsList,
          notes: `AI complete with customized parameters! ${result.generationReport?.notes || ""}`
        });
      } else {
        throw new Error("Invalid output formatting from AI solver.");
      }

    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Could not connect to Gemini. Switching to robust local solver mode instead.");
      // Fallback instantly to local solve
      const result = autoGenerateLocal(sections, daysPerWeek, periodsList);
      setMasterSchedules(result.schedules);
      setReport({
        ...result.report,
        notes: `AI mode failed (${err.message}). Replaced with optimized local procedural solver calculations.`
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle cell click selection (triggers swap action)
  const handleCellClick = (sectionId: string, dayName: string, periodNumber: number, slot: TimetableSlot) => {
    if (slot.periodType === "break") return; // cannot swap or move break slot positions

    // If no cell is selected yet, register this as first swap candidate
    if (!selectedSwapCell) {
      setSelectedSwapCell({
        sectionId,
        dayName,
        periodNumber,
        courseId: slot.courseId
      });
    } else {
      // Must swap within the SAME section
      if (selectedSwapCell.sectionId !== sectionId) {
        // Switch choice to the new section cell instead
        setSelectedSwapCell({
          sectionId,
          dayName,
          periodNumber,
          courseId: slot.courseId
        });
        return;
      }

      // Execute internal swap
      const updatedSchedules = masterSchedules.map(secSched => {
        if (secSched.sectionId !== sectionId) return secSched;

        return {
          ...secSched,
          days: secSched.days.map(dSched => {
            const isTargetDay = dSched.dayName === dayName;
            const isSourceDay = dSched.dayName === selectedSwapCell.dayName;

            if (!isTargetDay && !isSourceDay) return dSched;

            return {
              ...dSched,
              slots: dSched.slots.map(sl => {
                // If it's the target cell, swap in source cell parameters
                if (isTargetDay && sl.periodNumber === periodNumber) {
                  // Find original source cell content
                  const srcDay = secSched.days.find(d => d.dayName === selectedSwapCell.dayName);
                  const srcSlot = srcDay?.slots.find(s => s.periodNumber === selectedSwapCell.periodNumber);
                  return {
                    ...sl,
                    courseId: srcSlot?.courseId || null,
                    courseName: srcSlot?.courseName || null,
                    instructor: srcSlot?.instructor || null,
                    room: srcSlot?.room || null
                  };
                }

                // If it's the source cell, swap in target cell parameters
                if (isSourceDay && sl.periodNumber === selectedSwapCell.periodNumber) {
                  const targetDay = secSched.days.find(d => d.dayName === dayName);
                  const targetSlot = targetDay?.slots.find(s => s.periodNumber === periodNumber);
                  return {
                    ...sl,
                    courseId: targetSlot?.courseId || null,
                    courseName: targetSlot?.courseName || null,
                    instructor: targetSlot?.instructor || null,
                    room: targetSlot?.room || null
                  };
                }

                return sl;
              })
            };
          })
        };
      });

      setMasterSchedules(updatedSchedules);

      // Instantly run the Auditor algorithm to re-calculate double bookings of instructors and classrooms
      const conflictsList: string[] = [];
      const updatedReport = calculateReportStatistics(updatedSchedules, conflictsList);
      setReport({
        ...updatedReport,
        conflictsList,
        notes: "Timetable updated manually! Reviewed overlap metrics correctly."
      });

      // Clear swap indicator
      setSelectedSwapCell(null);
    }
  };

  // Reset entire timetable
  const handleReset = () => {
    setSections(DEMO_SECTIONS);
    setActiveSectionId("sec-1");
    setDaysPerWeek(5);
    setAcademicYear("2026-2027");
    setSemester("V");
    setPeriodsList(DEFAULT_PERIODS);
    setPeriodsCount(9);
    setAiCustomInstruction("");
    setAiError(null);
    setSelectedSwapCell(null);

    // Regenerate Demo schedules
    setTimeout(() => {
      const result = autoGenerateLocal(DEMO_SECTIONS, 5, DEFAULT_PERIODS);
      setMasterSchedules(result.schedules);
      setReport(result.report);
    }, 100);
  };

  const handlePrint = () => {
    window.print();
  };

  // Find dynamic details of Course by ID on active section
  const getCourseDetails = (secId: string, courseId: string | null): Course | undefined => {
    if (!courseId) return undefined;
    const sec = sections.find(s => s.id === secId);
    return sec?.courses.find(c => c.id === courseId);
  };

  // Helper colors mapping for beautiful tags
  const getColorClasses = (color: string) => {
    const map: { [key: string]: { bg: string, text: string, border: string } } = {
      blue: { bg: "bg-blue-50 dark:bg-blue-950/40", text: "text-blue-700 dark:text-blue-300", border: "border-blue-200 dark:border-blue-900/60" },
      sky: { bg: "bg-sky-50 dark:bg-sky-950/40", text: "text-sky-700 dark:text-sky-300", border: "border-sky-200 dark:border-sky-900/60" },
      indigo: { bg: "bg-indigo-50 dark:bg-indigo-950/40", text: "text-indigo-700 dark:text-indigo-300", border: "border-indigo-200 dark:border-indigo-900/60" },
      violet: { bg: "bg-violet-50 dark:bg-violet-950/40", text: "text-violet-700 dark:text-violet-300", border: "border-violet-200 dark:border-violet-900/60" },
      teal: { bg: "bg-teal-50 dark:bg-teal-950/40", text: "text-teal-700 dark:text-teal-300", border: "border-teal-200 dark:border-teal-900/60" },
      emerald: { bg: "bg-emerald-50 dark:bg-emerald-950/40", text: "text-emerald-700 dark:text-emerald-300", border: "border-emerald-200 dark:border-emerald-900/60" },
      cyan: { bg: "bg-cyan-50 dark:bg-cyan-950/40", text: "text-cyan-700 dark:text-cyan-300", border: "border-cyan-200 dark:border-cyan-900/60" },
      amber: { bg: "bg-amber-50 dark:bg-amber-950/40", text: "text-amber-700 dark:text-amber-300", border: "border-amber-200 dark:border-amber-900/60" },
      orange: { bg: "bg-orange-50 dark:bg-orange-950/40", text: "text-orange-700 dark:text-orange-300", border: "border-orange-200 dark:border-orange-900/60" },
    };
    return map[color] || map.blue;
  };

  const activeSection = sections.find(s => s.id === activeSectionId) || sections[0];
  const activeSchedule = masterSchedules.find(ms => ms.sectionId === activeSectionId);

  // Filter out duplicate instructor names in other sections to help auto fill suggestions
  const allKnownInstructors = Array.from(new Set(sections.flatMap(s => s.courses.map(c => c.instructor))));
  const allKnownRooms = Array.from(new Set(sections.flatMap(s => s.courses.map(c => c.room))));

  if (!isLoggedIn) {
    return (
      <div className={`min-h-screen font-sans flex items-center justify-center transition-colors duration-300 p-4 sm:p-6 md:p-8 relative overflow-hidden ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"}`}>
        {/* Floating background blobs */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="w-full max-w-4xl relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
          
          {/* LEFT COLUMN: BRANDING AND APPRECIATION */}
          <div className="md:col-span-5 flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-blue-900 via-indigo-950 to-slate-950 text-white shadow-xl min-h-[300px]">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="bg-white p-1 rounded-2xl border border-white/20 shadow-md flex items-center justify-center overflow-hidden">
                  <img src={collegeLogo} alt="Karat Poly Technic College Logo" className="w-10 h-10 object-contain" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <span className="text-[9px] font-extrabold tracking-widest text-blue-300 uppercase bg-blue-500/25 px-1.5 py-0.5 rounded">ESTD 1998</span>
                  <h2 className="font-extrabold text-sm tracking-wide text-slate-200">KARAT POLY TECHNIC</h2>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
                  ICT Department <span className="text-blue-300">Timetable Portal</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Welcome to the academic scheduler planning division. Sign in to view, customize, print, or generate conflict-free department schedules dynamically.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">Portal Features</div>
                <ul className="text-xs text-slate-400 space-y-2">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                    <span>Admin Master Control & Generation</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                    <span>Conflict-Free Room & Teacher Rules</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                    <span>Personal Faculty & Student Views</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 mt-6 flex justify-between items-center text-[10px] text-slate-400 font-mono">
              <span>Session: 2026-2027</span>
              <span>v2.4 Ready</span>
            </div>
          </div>

          {/* RIGHT COLUMN: CORE LOGIN AND DEMO CHOOSE VIEW */}
          <div className={`md:col-span-7 p-6 sm:p-8 rounded-3xl border shadow-xl flex flex-col justify-between ${darkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"}`}>
            <div>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h4 className="font-extrabold text-lg tracking-tight">Portal Authentication</h4>
                  <p className="text-xs text-slate-400">Log in with credentials or choose a quick-access role below.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className={`p-2 rounded-xl border ${darkMode ? "bg-slate-950 border-slate-800 hover:bg-slate-850" : "bg-slate-100 border-slate-200 hover:bg-slate-200"}`}
                >
                  {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
                </button>
              </div>

              <form onSubmit={handleFormLogin} className="space-y-4">
                {loginError && (
                  <div className="p-3 bg-rose-500/15 border border-rose-500/20 rounded-xl text-xs text-rose-500 font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Username / ID</label>
                  <input
                    type="text"
                    placeholder="e.g. ICT"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className={`w-full p-2.5 text-xs rounded-xl border outline-none focus:ring-1 focus:ring-blue-500 ${darkMode ? "bg-slate-950 border-slate-850 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"}`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Security PIN / Password</label>
                  <div className="relative">
                    <input
                      type={isPasswordVisible ? "text" : "password"}
                      placeholder="e.g. 12345678"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className={`w-full p-2.5 text-xs rounded-xl border outline-none focus:ring-1 focus:ring-blue-500 pr-10 ${darkMode ? "bg-slate-950 border-slate-850 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"}`}
                    />
                    <button
                      type="button"
                      onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-350 p-1"
                    >
                      {isPasswordVisible ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition duration-150 uppercase tracking-wider cursor-pointer shadow-md shadow-blue-500/10 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300" /> Access Application
                </button>
              </form>

              {/* QUICK ONE-TAP LOGIN ACCOUNTS */}
              <div className="mt-8 border-t border-slate-100 dark:border-slate-800 pt-6">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">One-Tap Quick Mock Sign In</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handlePresetLogin('admin')}
                    className="p-2.5 rounded-xl border border-blue-500/30 hover:border-blue-500 bg-blue-500/5 hover:bg-blue-500/10 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-xs text-blue-500 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" /> ICT (Admin)
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Loads Username: ICT</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePresetLogin('faculty')}
                    className="p-2.5 rounded-xl border border-indigo-500/30 hover:border-indigo-500 bg-indigo-500/5 hover:bg-indigo-500/10 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-xs text-indigo-500 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> Faculty
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Filter/Track own classes</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePresetLogin('student')}
                    className="p-2.5 rounded-xl border border-emerald-500/30 hover:border-emerald-500 bg-emerald-500/5 hover:bg-emerald-500/10 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-xs text-emerald-500 flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5" /> Student
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Printable schedule view</p>
                  </button>
                </div>
              </div>
            </div>

            <div className="text-center text-[10px] text-slate-500 mt-8 font-serif leading-relaxed">
              Note: Use your registered department credentials to access the scheduler console (Username: <strong className="text-blue-500 dark:text-blue-400">ICT</strong>, Security PIN: <strong className="text-blue-500 dark:text-blue-400">12345678</strong>).
            </div>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"}`}>
      
      {/* PRINT-ONLY TIMETABLE EXPORT VIEW */}
      <div className="hidden print:block p-8 bg-white text-black min-h-screen">
        <div className="text-center pb-6 border-b-2 border-black">
          <div className="flex justify-center items-center gap-3">
            <img src={collegeLogo} alt="Karat Poly Technic College Logo" className="w-12 h-12 object-contain" referrerPolicy="no-referrer" />
            <div>
              <h1 className="text-2xl font-bold uppercase tracking-wide">Karat Poly Technic College</h1>
              <p className="text-sm font-semibold tracking-wider text-slate-700 uppercase">Department of Information & Communication Technology (ICT)</p>
            </div>
          </div>
          <div className="mt-4 flex justify-between px-6 text-xs text-slate-600">
            <div><strong>Academic Year:</strong> {academicYear}</div>
            <div><strong>Semester:</strong> {semester}</div>
            <div><strong>Department:</strong> {department}</div>
          </div>
        </div>

        {/* Dynamic Timetables per Section in print */}
        {masterSchedules.map((secSched) => (
          <div key={secSched.sectionId} className="mt-6 page-break-after relative">
            {/* Soft background watermark in print view */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.06] pointer-events-none select-none z-0">
              <img src={collegeLogo} alt="College Watermark" className="w-80 h-80 object-contain" referrerPolicy="no-referrer" />
            </div>
            <h2 className="text-lg font-bold border-b border-slate-400 pb-1 mb-3 text-blue-800 uppercase relative z-10">{secSched.sectionName} Timetable</h2>
            <table className="w-full border-collapse border border-slate-400 text-xs text-center relative z-10 bg-transparent">
              <thead>
                <tr className="bg-slate-100 font-bold">
                  <th className="border border-slate-400 p-2">Time Slot</th>
                  {daysPerWeek === 5 ? (
                    <>
                      <th className="border border-slate-400 p-2">Monday</th>
                      <th className="border border-slate-400 p-2">Tuesday</th>
                      <th className="border border-slate-400 p-2">Wednesday</th>
                      <th className="border border-slate-400 p-2">Thursday</th>
                      <th className="border border-slate-400 p-2">Friday</th>
                    </>
                  ) : (
                    <>
                      <th className="border border-slate-400 p-2">Monday</th>
                      <th className="border border-slate-400 p-2">Tuesday</th>
                      <th className="border border-slate-400 p-2">Wednesday</th>
                      <th className="border border-slate-400 p-2">Thursday</th>
                      <th className="border border-slate-400 p-2">Friday</th>
                      <th className="border border-slate-400 p-2">Saturday</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {periodsList.map((pd) => (
                  <tr key={pd.periodNumber} className={pd.type === "break" ? "bg-slate-50 font-semibold text-slate-500" : ""}>
                    <td className="border border-slate-400 p-2 font-medium">
                      <div className="font-bold">{pd.label}</div>
                      <div className="text-[10px] text-slate-500">{pd.startTime} - {pd.endTime}</div>
                    </td>
                    {(daysPerWeek === 5 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5]).map((dIdx) => {
                      const dayName = daysPerWeek === 6 ? DAYS_OF_WEEK_6[dIdx] : DAYS_OF_WEEK_5[dIdx];
                      const daySched = secSched.days.find(d => d.dayName === dayName);
                      const slot = daySched?.slots.find(s => s.periodNumber === pd.periodNumber);

                      if (!slot) return <td key={dIdx} className="border border-slate-400 p-2">-</td>;

                      if (slot.periodType === "break") {
                        return (
                          <td key={dIdx} className="border border-slate-400 p-2 bg-slate-100 font-bold tracking-widest text-[#555] text-[10px]" colSpan={1}>
                            {slot.label.toUpperCase()}
                          </td>
                        );
                      }

                      return (
                        <td key={dIdx} className="border border-slate-400 p-2 text-center align-middle">
                          {slot.courseName ? (
                            <div>
                              <div className="font-bold text-slate-900">{slot.courseName}</div>
                              <div className="text-[10px] text-slate-600">{slot.instructor}</div>
                              <div className="text-[10px] text-slate-500 italic mt-0.5">{slot.room}</div>
                            </div>
                          ) : (
                            <span className="text-slate-300 italic text-[10px]">Free Slot</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        {/* Approval signatures at bottom of printout */}
        <div className="mt-16 flex justify-between px-10 text-xs">
          <div className="text-center w-40">
            <div className="border-b border-black h-8"></div>
            <div className="mt-2 font-semibold">Prepared by: HOD, ICT</div>
          </div>
          <div className="text-center w-40">
            <div className="border-b border-black h-8"></div>
            <div className="mt-2 font-semibold">Approved by: Academic Dean</div>
          </div>
          <div className="text-center w-40">
            <div className="border-b border-black h-8"></div>
            <div className="mt-2 font-semibold">Approved by: Principal</div>
          </div>
        </div>

        <div className="text-center text-[10px] text-slate-400 mt-20">
          Generated automatically by Karat Poly Technic College ICT AI Timetable Generator System. Copyright © 2026.
        </div>
      </div>

      {/* PRIMARY WEB INTERFACE */}
      <div className="block print:hidden pb-12">
        
        {/* HEADER BLOCK */}
        <header id="main-header" className="relative text-white overflow-hidden shadow-lg bg-gradient-to-r from-blue-900 via-indigo-930 to-slate-950">
          <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
          {/* Large elegant watermark logo covering the entire blue header block */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.14] pointer-events-none select-none overflow-hidden">
            <img src={collegeLogo} alt="Header Logo Watermark" className="w-[450px] h-[450px] sm:w-[600px] sm:h-[600px] md:w-[750px] md:h-[750px] object-contain filter brightness-110 saturate-75" referrerPolicy="no-referrer" />
          </div>
          
          <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-white p-1 rounded-2xl shadow-inner flex items-center justify-center overflow-hidden border border-white/20">
                <img src={collegeLogo} alt="Karat Poly Technic College Logo" className="w-11 h-11 object-contain" referrerPolicy="no-referrer" />
              </div>
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <span className="text-[10px] font-bold tracking-widest text-blue-300 uppercase bg-blue-500/20 px-2 py-0.5 rounded">ISO 9001:2015</span>
                  <span className="text-[10px] font-bold tracking-widest text-indigo-300 uppercase bg-indigo-500/20 px-2 py-0.5 rounded">ICT Department</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1 bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-blue-200">
                  Karat Poly Technic College
                </h1>
                <p className="text-xs md:text-sm text-slate-300 tracking-wide font-medium">
                  AI-Powered Academic Timetable Generator System
                </p>
              </div>
            </div>

            {/* Live Clock & Theme Toggles */}
            <div className="flex flex-wrap items-center gap-3">
              {loginUser && (
                <div className="bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-xl flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/30 border border-blue-500/45 flex items-center justify-center font-bold text-xs text-blue-300 shadow-inner">
                    {loginUser.role === "admin" ? "AD" : loginUser.role === "faculty" ? "FC" : "ST"}
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-extrabold tracking-wider text-slate-100 leading-none">
                      {loginUser.fullName}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={`text-[8px] uppercase tracking-widest font-extrabold px-1.5 py-0.5 rounded leading-none ${
                        loginUser.role === "admin" ? "bg-rose-500/35 text-rose-300 border border-rose-500/25" :
                        loginUser.role === "faculty" ? "bg-indigo-500/35 text-indigo-300 border border-indigo-500/25" :
                        "bg-emerald-500/35 text-emerald-300 border border-emerald-500/25"
                      }`}>
                        {loginUser.role.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-black/35 backdrop-blur-md text-right border border-white/10 px-3.5 py-1.5 rounded-xl flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-blue-400 animate-pulse" />
                <div className="text-left">
                  <div className="font-mono font-bold text-slate-100 tracking-wider text-xs leading-none">
                    {currentTime.toLocaleTimeString("en-US", { hour12: false })}
                  </div>
                  <div className="text-[9px] text-slate-450 uppercase tracking-widest mt-0.5 leading-none">
                    {currentTime.toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' })}
                  </div>
                </div>
              </div>

              <button
                id="theme-toggle"
                onClick={() => setDarkMode(!darkMode)}
                className="bg-white/10 hover:bg-white/20 border border-white/10 p-2 rounded-xl cursor-pointer transition text-slate-200"
                title="Toggle visual style theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-300" />}
              </button>

              <button
                id="signout-button"
                onClick={handleLogout}
                className="bg-rose-500/15 hover:bg-rose-500/30 border border-rose-500/30 p-2 rounded-xl cursor-pointer transition text-rose-300 flex items-center gap-1.5 text-xs font-bold tracking-wide"
                title="Log out of session"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          <div className="bg-blue-600/10 border-t border-white/5 py-2.5">
            <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-xs text-slate-300 font-mono">
              <div className="flex items-center gap-2">
                <span className="inline-block w-20 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                <span>SYSTEM STATUS: CONFLICT SOLVER AGENT READY</span>
              </div>
              <div>Academic Session: {academicYear}</div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          
          {/* STATS OVERVIEW CARDS */}
          <section id="stats-dashboard" className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className={`p-4 rounded-2xl border transition-all ${darkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"} flex items-center gap-4 shadow-sm`}>
              <div className="bg-blue-500/10 text-blue-600 p-3 rounded-xl">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Sections</p>
                <p className="text-xl font-extrabold">{sections.length}</p>
              </div>
            </div>
            
            <div className={`p-4 rounded-2xl border transition-all ${darkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"} flex items-center gap-4 shadow-sm`}>
              <div className="bg-indigo-500/10 text-indigo-600 p-3 rounded-xl">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Courses Scheduled</p>
                <p className="text-xl font-extrabold">
                  {sections.reduce((acc, curr) => acc + curr.courses.length, 0)}
                </p>
              </div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${darkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"} flex items-center gap-4 shadow-sm`}>
              <div className="bg-teal-500/10 text-teal-600 p-3 rounded-xl">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Conflict Optimization Score</p>
                <div className="flex items-center gap-1.5">
                  <p className="text-xl font-extrabold text-teal-600">{report.distributionScore}%</p>
                  <span className="text-[10px] bg-teal-100 dark:bg-teal-950/50 text-teal-700 px-1.5 py-0.5 rounded">Optimal</span>
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${darkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"} flex items-center gap-4 shadow-sm`}>
              <div className={`p-3 rounded-xl ${report.conflictsFound === 0 ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"}`}>
                {report.conflictsFound === 0 ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5 animate-bounce" />}
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Double-Book Overlaps</p>
                <p className={`text-xl font-extrabold ${report.conflictsFound === 0 ? "text-emerald-500" : "text-rose-500"}`}>
                  {report.conflictsFound} conflicts
                </p>
              </div>
            </div>
          </section>

          {/* TWO COLUMN GRID: Left Side - Settings & Configuration, Right Side - Generator table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* CONFIGURATION SIDEBAR */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* ACADEMIC CONTEXT BOX */}
              <div className={`p-5 rounded-3xl border shadow-sm transition-all ${darkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"}`}>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-blue-500" />
                    <h2 className="font-bold text-sm uppercase tracking-wider">Academic Parameter Settings</h2>
                  </div>
                  {loginUser?.role !== "admin" && (
                    <span className="flex items-center gap-1 text-[9px] uppercase tracking-wider font-extrabold text-amber-500 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                      <Lock className="w-3 h-3" /> Read Only
                    </span>
                  )}
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-400 mb-1">Department</label>
                    <input
                      type="text"
                      disabled={loginUser?.role !== "admin"}
                      className={`w-full p-2.5 rounded-xl border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none disabled:opacity-75`}
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-400 mb-1">Academic Year</label>
                      <input
                        type="text"
                        disabled={loginUser?.role !== "admin"}
                        className={`w-full p-2.5 rounded-xl border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none disabled:opacity-75`}
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-400 mb-1">Semester</label>
                      <select
                        disabled={loginUser?.role !== "admin"}
                        className={`w-full p-2.5 rounded-xl border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none disabled:opacity-75`}
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                      >
                        <option value="I">Semester I</option>
                        <option value="II">Semester II</option>
                        <option value="III">Semester III</option>
                        <option value="IV">Semester IV</option>
                        <option value="V">Semester V</option>
                        <option value="VI">Semester VI</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-400 mb-1">Days per Week</label>
                      <select
                        disabled={loginUser?.role !== "admin"}
                        className={`w-full p-2.5 rounded-xl border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none disabled:opacity-75`}
                        value={daysPerWeek}
                        onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                      >
                        <option value={5}>5 Days (Mon-Fri)</option>
                        <option value={6}>6 Days (Mon-Sat)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-400 mb-1">Periods Count</label>
                      <select
                        disabled={loginUser?.role !== "admin"}
                        className={`w-full p-2.5 rounded-xl border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none disabled:opacity-75`}
                        value={periodsCount}
                        onChange={(e) => handlePeriodsCountChange(Number(e.target.value))}
                      >
                        <option value={6}>6 Slots (e.g. half-day)</option>
                        <option value={7}>7 Slots</option>
                        <option value={8}>8 Slots</option>
                        <option value={9}>9 Slots (Standard Full-Day)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>


              {/* ACTIVE SECTIONS & COURSE EDITOR */}
              <div className={`p-5 rounded-3xl border shadow-sm transition-all ${darkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"}`}>
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-500" />
                    <h2 className="font-bold text-sm uppercase tracking-wider">Configure Sections ({sections.length})</h2>
                  </div>
                  {loginUser?.role === "admin" && (
                    <button
                      onClick={handleAddSection}
                      className="p-1 px-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Section
                    </button>
                  )}
                </div>

                {/* Section selection tabs */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {sections.map((sec) => (
                    <div
                      key={sec.id}
                      className={`flex items-center gap-1.5 p-1 rounded-xl border ${sec.id === activeSectionId ? "bg-blue-500/10 border-blue-500/50" : "bg-transparent border-slate-200 dark:border-slate-800"}`}
                    >
                      <button
                        onClick={() => { setActiveSectionId(sec.id); setSelectedSwapCell(null); }}
                        className={`text-xs px-2 py-1 font-bold rounded-lg cursor-pointer transition ${sec.id === activeSectionId ? "text-blue-500" : "text-slate-400 hover:text-slate-200"}`}
                      >
                        {sec.name.split(" ")[0]} {sec.name.split(" ")[1] || ""}
                      </button>
                      
                      {loginUser?.role === "admin" && sections.length > 1 && (
                        <button
                          onClick={() => handleDeleteSection(sec.id)}
                          className="text-slate-400 hover:text-rose-500 p-0.5"
                          title="Delete Section"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Active section rename option */}
                <div className="mb-4">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Customize Section Label Name</label>
                  <input
                    type="text"
                    disabled={loginUser?.role !== "admin"}
                    className={`w-full p-2 text-xs rounded-lg border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none font-bold disabled:opacity-75`}
                    value={activeSection.name}
                    onChange={(e) => handleRenameSection(activeSection.id, e.target.value)}
                  />
                </div>

                {/* COURSE MANAGMENT TITLE */}
                <div className="border-t border-slate-250 dark:border-slate-800/80 pt-4 mt-2">
                  <div className="flex justify-between items-center mb-3">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Courses scheduled inside section</p>
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                      Total: {activeSection.courses.reduce((sum, c) => sum + c.weeklyPeriods, 0)} hours per week
                    </span>
                  </div>

                  {/* List of current section courses */}
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {activeSection.courses.length === 0 ? (
                      <div className="text-center p-3 text-xs text-slate-400 italic">No courses added. Use demo assets or fill the form below.</div>
                    ) : (
                      activeSection.courses.map((crs) => {
                        const scheme = getColorClasses(crs.color);
                        return (
                          <div
                            key={crs.id}
                            className={`flex justify-between items-center p-2 rounded-xl border ${scheme.bg} ${scheme.border} text-xs transition`}
                          >
                            <div>
                              <div className="font-bold flex items-center gap-1.5">
                                <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 border border-blue-200"></span>
                                {crs.name}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-4">
                                <span className="flex items-center gap-0.5"><User className="w-2.5 h-2.5" /> {crs.instructor}</span>
                                <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" /> {crs.room}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold bg-white/50 dark:bg-black/35 px-2 py-0.5 rounded text-[10px]">
                                {crs.weeklyPeriods} Hrs
                              </span>
                              {loginUser?.role === "admin" && (
                                <button
                                  onClick={() => handleRemoveCourse(activeSection.id, crs.id)}
                                  className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                                  title="Remove Subject"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Form to add a course */}
                  {loginUser?.role !== "admin" ? (
                    <div className="border-t border-slate-150 dark:border-slate-800/80 pt-5 mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/15 text-center space-y-2">
                      <Lock className="w-5 h-5 text-amber-550 dark:text-amber-400 mx-auto animate-pulse" />
                      <h4 className="font-extrabold text-xs text-amber-600 dark:text-amber-400 uppercase tracking-widest">Course Registry Locked</h4>
                      <p className="text-[10px] text-slate-400 leading-relaxed font-serif">
                        Syllabus additions, duration changes, and direct faculty room coordinates are read-only for guest views. Log in as HOD to configure.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleAddCourse} className="border-t border-slate-100 dark:border-slate-800/80 pt-4 mt-4 space-y-3">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Add New Course to active Section</p>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <input
                            type="text"
                            placeholder="CS004 Embedded Systems"
                            className={`w-full p-2 text-xs rounded-lg border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none`}
                            value={newCourseName}
                            onChange={(e) => setNewCourseName(e.target.value)}
                          />
                        </div>
                        
                        <div>
                          <input
                            type="text"
                            placeholder="Instructor (e.g. Prof. Alice)"
                            list="instructor-suggestions"
                            className={`w-full p-2 text-xs rounded-lg border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none`}
                            value={newCourseInstructor}
                            onChange={(e) => setNewCourseInstructor(e.target.value)}
                          />
                          <datalist id="instructor-suggestions">
                            {allKnownInstructors.map((ins, i) => <option key={i} value={ins} />)}
                          </datalist>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <input
                            type="text"
                            placeholder="Room / Lab A"
                            list="room-suggestions"
                            className={`w-full p-2 text-xs rounded-lg border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none`}
                            value={newCourseRoom}
                            onChange={(e) => setNewCourseRoom(e.target.value)}
                          />
                          <datalist id="room-suggestions">
                            {allKnownRooms.map((rm, i) => <option key={i} value={rm} />)}
                          </datalist>
                        </div>

                        <div className="flex gap-2">
                          <select
                            className={`w-full p-2 text-xs rounded-lg border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none`}
                            value={newCourseType}
                            onChange={(e: any) => setNewCourseType(e.target.value)}
                          >
                            <option value="Theory">Theory Class</option>
                            <option value="Practical/Lab">Practical / Lab</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-1/2">
                          <label className="block text-[9px] text-slate-400 font-bold mb-0.5">Hours Per Week</label>
                          <input
                            type="number"
                            min="1"
                            max="4"
                            className={`w-full p-1.5 text-xs rounded-lg border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none`}
                            value={newCoursePeriods}
                            onChange={(e) => setNewCoursePeriods(Number(e.target.value))}
                          />
                        </div>

                        <div className="w-1/2">
                          <label className="block text-[9px] text-slate-400 font-bold mb-0.5">Assigned Theme</label>
                          <select
                            className="w-full p-1.5 text-xs rounded-lg border dark:bg-slate-950 border-slate-800 outline-none"
                            value={newCourseColor}
                            onChange={(e) => setNewCourseColor(e.target.value)}
                          >
                            <option value="blue">Royal Blue</option>
                            <option value="sky">Sky Aqua</option>
                            <option value="indigo">Violet Indigo</option>
                            <option value="violet">Deep Purple</option>
                            <option value="teal">Forest Teal</option>
                            <option value="emerald">Jade Green</option>
                            <option value="cyan">Ocean Teal</option>
                            <option value="amber">Warm Gold</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white hover:text-blue-400 cursor-pointer text-xs font-bold transition flex items-center justify-center gap-1 shadow-sm uppercase tracking-wider"
                      >
                        <Plus className="w-3.5 h-3.5" /> Save New Entry
                      </button>
                    </form>
                  )}
                </div>
              </div>

            </div>

            {/* TIMETABLE VIEWPORT & SOLVER ACTIONS */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* TWO MODE Timetable solver parameters panel */}
              <div className={`p-5 rounded-3xl border shadow-md transition-all ${darkMode ? "bg-slate-900/60 border-slate-800/80" : "bg-white border-slate-200"}`}>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-4 mb-4">
                  <div>
                    <h2 className="font-extrabold text-lg flex items-center gap-1.5 text-blue-600">
                      <Sparkles className="w-5 h-5 animate-pulse text-yellow-500" />
                      Dynamic Scheduler Engine Panel
                    </h2>
                    <p className="text-xs text-slate-400">Launch optimized local algorithmic placements or unleash Gemini generative intelligence constraints.</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {loginUser?.role === "admin" && (
                      <button
                        onClick={handleReset}
                        className="py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-800 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold uppercase cursor-pointer flex items-center gap-1 transition"
                        title="Reset Academic Parameters to Defaults"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                      </button>
                    )}

                    <button
                      onClick={handlePrint}
                      className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold text-xs uppercase cursor-pointer flex items-center gap-1 transition text-blue-500"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Layout
                    </button>
                  </div>
                </div>

                {/* Constraint prompts for Gemini AI option */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Sparkle className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    {loginUser?.role !== "admin" ? "Active AI Optimization constraints" : "Specify custom AI constraints (Optional)"}
                  </label>
                  <textarea
                    rows={2}
                    disabled={loginUser?.role !== "admin"}
                    className={`w-full p-3 text-xs rounded-xl border ${darkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"} focus:ring-1 focus:ring-blue-500 outline-none disabled:opacity-70`}
                    placeholder={loginUser?.role !== "admin" ? "Schedules computed automatically inline with department rules." : "E.g. 'Ensure Dr. Paulose teaches early periods only. Mrs. Shahna prefers Lab sessions reserved on Thursday morning. Keep classrooms free on Wednesdays afternoon.'"}
                    value={aiCustomInstruction}
                    onChange={(e) => setAiCustomInstruction(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Local Solve Button */}
                  <button
                    onClick={handleLocalGen}
                    disabled={loginUser?.role !== "admin" || isGenerating}
                    className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800/40 dark:disabled:bg-slate-900/40 text-white text-xs font-extrabold uppercase tracking-widest shadow-sm hover:shadow transition-all disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                  >
                    <Sliders className="w-4 h-4 text-emerald-400 group-hover:rotate-12 transition-transform" />
                    {loginUser?.role !== "admin" ? "Local Solver Locked" : "Trigger Local solver"}
                  </button>

                  {/* Gemini AI Solve Button */}
                  <button
                    onClick={handleAiGen}
                    disabled={loginUser?.role !== "admin" || isGenerating}
                    className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white text-xs font-extrabold uppercase tracking-widest shadow-md transition-all disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                  >
                    <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                    {loginUser?.role !== "admin" ? "Gemini AI locked" : "Gemini AI Generator"}
                  </button>
                </div>

                {/* Loading State Feedback */}
                <AnimatePresence>
                  {isGenerating && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="mt-4 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center gap-4"
                    >
                      <div className="w-5 h-5 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <div className="text-xs">
                        <p className="font-bold text-blue-500 uppercase tracking-widest animate-pulse">
                          {isAiMode ? "Deploying Gemini Multi-Objective Optimization Matrix..." : "Computing Constraint Satisfaction local heuristics..."}
                        </p>
                        <p className="text-slate-400 mt-0.5">Calculating conflict matrices, balancing hours, and optimizing department room schedules...</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Fallback Warning Box */}
                {aiError && (
                  <div className="mt-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span><strong>API Warning:</strong> {aiError} (Locally resolved constraint schedule loaded instead).</span>
                  </div>
                )}
              </div>

              {/* SECTION TIMETABLE PREVIEW EXPORTS */}
              <div className={`p-5 rounded-3xl border shadow-lg transition-all ${darkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"}`}>
                
                {/* Visual grid header menu */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800/80">
                  <div>
                    <h3 className="font-extrabold text-base tracking-tight text-indigo-500 uppercase">
                      {activeSection.name} Master Schedule
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {loginUser?.role === "admin" 
                        ? "Click any occupied slot to select, then click another slot in the same section to swap courses easily." 
                        : "Comprehensive visual course plan. Manual dragging / swapping is restricted for your role."}
                    </p>
                  </div>
                  
                  {/* Select indicator box */}
                  {selectedSwapCell ? (
                    <div className="bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs py-1.5 px-3 rounded-xl flex items-center gap-1 animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      <span>Ready to swap Cell on <strong>{selectedSwapCell.dayName} Period {selectedSwapCell.periodNumber}</strong>. Click target cell.</span>
                      <button onClick={() => setSelectedSwapCell(null)} className="text-amber-500 underline ml-2 cursor-pointer font-bold">Cancel</button>
                    </div>
                  ) : (
                    loginUser?.role === "faculty" && (
                      <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3.5 py-1.5 rounded-xl">
                        <input
                          type="checkbox"
                          id="faculty-toggle"
                          checked={showInstructorOnlyFilter}
                          onChange={(e) => setShowInstructorOnlyFilter(e.target.checked)}
                          className="w-3.5 h-3.5 accent-blue-600 rounded cursor-pointer"
                        />
                        <label htmlFor="faculty-toggle" className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                          Focalize only my assigned lectures
                        </label>
                      </div>
                    )
                  )}
                </div>

                {/* THE MAIN WEEKLY TIMETABLE TABLE GRID */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 relative bg-white dark:bg-slate-900/40">
                  {/* Subtle centered watermark within the timetable table itself */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-[0.08] dark:opacity-[0.06] pointer-events-none select-none z-0">
                    <img src={collegeLogo} alt="College Logo Watermark" className="w-80 h-80 object-contain" referrerPolicy="no-referrer" />
                  </div>
                  <table className="w-full border-collapse text-left text-xs min-w-[700px] relative z-10 bg-transparent">
                    <thead>
                      <tr className={`${darkMode ? "bg-slate-950 text-slate-300" : "bg-slate-100 text-slate-700"} font-bold text-center`}>
                        <th className="p-3 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-extrabold tracking-wider w-28">Period & Time</th>
                        <th className="p-3 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-extrabold tracking-wider">Monday</th>
                        <th className="p-3 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-extrabold tracking-wider">Tuesday</th>
                        <th className="p-3 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-extrabold tracking-wider">Wednesday</th>
                        <th className="p-3 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-extrabold tracking-wider">Thursday</th>
                        <th className="p-3 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-extrabold tracking-wider">Friday</th>
                        {daysPerWeek === 6 && (
                          <th className="p-3 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-extrabold tracking-wider">Saturday</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {periodsList.map((pd) => (
                        <tr key={pd.periodNumber} className={pd.type === "break" ? "bg-slate-100/45 dark:bg-slate-950/40" : ""}>
                          
                          {/* Left period duration tag */}
                          <td className="p-3 border-b border-slate-200 dark:border-slate-850/60 font-semibold text-center border-r border-slate-200 dark:border-slate-800">
                            <span className="font-extrabold block text-blue-600 dark:text-blue-400">{pd.label}</span>
                            <span className="text-[10px] text-slate-500 block font-mono mt-0.5">{pd.startTime} - {pd.endTime}</span>
                          </td>

                          {/* Map day columns dynamic */}
                          {(daysPerWeek === 5 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5]).map((dIdx) => {
                            const dayName = daysPerWeek === 6 ? DAYS_OF_WEEK_6[dIdx] : DAYS_OF_WEEK_5[dIdx];
                            const daySched = activeSchedule?.days.find(d => d.dayName === dayName);
                            const slot = daySched?.slots.find(s => s.periodNumber === pd.periodNumber);

                            if (!slot) return <td key={dIdx} className="p-3 border-b border-slate-200 dark:border-slate-800">-</td>;

                            // Render break slots elegantly spanning across column grid
                            if (slot.periodType === "break") {
                              return (
                                <td
                                  key={dIdx}
                                  className="p-3 border-b border-slate-200 dark:border-slate-800/60 bg-slate-100/80 dark:bg-slate-950/70 text-center uppercase tracking-widest font-extrabold text-slate-400 dark:text-slate-600 text-[10px]"
                                >
                                  {slot.label}
                                </td>
                              );
                            }

                            // Match specific style theme of Course color if populated
                            const matchingCourse = getCourseDetails(activeSection.id, slot.courseId);
                            const scheme = matchingCourse ? getColorClasses(matchingCourse.color) : null;
                            const isSelected = selectedSwapCell && 
                                              selectedSwapCell.dayName === dayName && 
                                              selectedSwapCell.periodNumber === pd.periodNumber;

                            // Faculty Highlights and specific filters
                            const isFacultyUser = loginUser?.role === "faculty";
                            const activeFacultyName = loginUser?.filterValue || "";
                            const isMyCourse = isFacultyUser && slot.instructor && activeFacultyName && 
                                                slot.instructor.toLowerCase().includes(activeFacultyName.toLowerCase());
                            const fadeCourse = isFacultyUser && showInstructorOnlyFilter && slot.courseName && !isMyCourse;
                            const isAdmin = loginUser?.role === "admin";

                            return (
                              <td
                                key={dIdx}
                                onClick={() => {
                                  if (isAdmin) {
                                    handleCellClick(activeSection.id, dayName, pd.periodNumber, slot);
                                  }
                                }}
                                className={`p-1.5 border-b border-slate-200 dark:border-slate-850/60 align-middle transition-all duration-200 ${isAdmin ? "cursor-pointer hover:scale-[1.01]" : "cursor-default"} ${isSelected ? "ring-2 ring-amber-500 shadow" : ""} ${fadeCourse ? "opacity-25 scale-95 saturate-50 hover:opacity-40" : ""}`}
                              >
                                {slot.courseName ? (
                                  <div className={`p-2.5 rounded-xl border relative overflow-hidden transition ${scheme?.bg} ${scheme?.border} ${isMyCourse ? "ring-2 ring-amber-400 dark:ring-amber-500 shadow-amber-500/10 shadow-lg" : "shadow-sm"}`}>
                                    <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l ${isMyCourse ? "bg-amber-400" : "bg-blue-500"}`}></div>
                                    <div className={`font-bold pr-4 truncate ${scheme?.text}`}>
                                      {slot.courseName}
                                    </div>
                                    <div className="font-medium text-slate-500 dark:text-slate-400 text-[10px] mt-1 flex items-center gap-1">
                                      <User className="w-3 h-3 shrink-0" /> <span className="truncate">{slot.instructor}</span>
                                    </div>
                                    <div className="text-[9px] text-slate-450 dark:text-slate-500 mt-0.5 flex items-center justify-between">
                                      <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5 shrink-0" /> {slot.room}</span>
                                      
                                      {isMyCourse && (
                                        <span className="bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[8px] font-bold px-1.5 py-0.2 rounded uppercase scale-90">MY CLASS</span>
                                      )}
                                      
                                      {!isMyCourse && matchingCourse?.type === "Practical/Lab" && (
                                        <span className="bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 text-[8px] font-bold px-1 py-0.2 rounded uppercase scale-90">Lab</span>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="p-3 text-center text-slate-300 dark:text-slate-800 italic text-[11px] hover:text-blue-400">
                                    Free Period
                                  </div>
                                )}
                              </td>
                            );
                          })}

                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* TIMETABLE METADATA / STATS AND GENERAL COMPLIANCE */}
                <div className={`mt-5 p-4 rounded-2xl border ${darkMode ? "bg-slate-950 border-slate-800/80" : "bg-slate-50 border-slate-200"} flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs`}>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
                    <span className="font-medium text-slate-400 leading-tight">
                      <strong>Audit Log:</strong> {report.notes}
                    </span>
                  </div>

                  <div className="flex gap-4 font-bold uppercase tracking-wider text-[9px] text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-blue-500"></span>
                      <span>Theory Blocks</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded bg-indigo-500"></span>
                      <span>Continuous Labs</span>
                    </div>
                  </div>
                </div>
              </div>


              {/* CONFLICTS LIST AUDITOR ACCORDION */}
              {report.conflictsFound > 0 && (
                <div className="p-5 bg-rose-500/10 border border-rose-500/20 rounded-3xl">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce" />
                    <h4 className="font-extrabold text-sm uppercase tracking-wide text-rose-400">Overlapping Schedule Conflict Alerts</h4>
                  </div>
                  <ul className="space-y-1.5 text-xs text-rose-400 font-mono list-disc pl-5">
                    {report.conflictsList.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                  <p className="mt-4 text-[10px] text-slate-400 italic">
                    Tip: Instructor and Laboratory Room conflicts can be resolved automatically by clicking "Gemini AI Generator" again, or manually swapping overlapping highlighted cards above.
                  </p>
                </div>
              )}

            </div>

          </div>
        </main>

        {/* COLLEGE INSTITUTION FOOTER FOOTPRINT */}
        <footer className="max-w-7xl mx-auto px-4 mt-16 pt-8 border-t border-slate-200 dark:border-slate-850/60 pb-8 text-center">
          <div className="flex justify-center items-center gap-2 text-slate-400 mb-1.5">
            <Building className="w-4 h-4" />
            <span className="font-extrabold text-xs uppercase tracking-widest text-slate-450">Karat Poly Technic College</span>
          </div>
          <p className="text-xs text-slate-400 font-semibold tracking-wide">
            Department of Information & Communication Technology (ICT) • AI Timetable Generation System
          </p>
          <p className="text-[10px] text-slate-500 font-medium tracking-wider mt-2 font-mono uppercase bg-slate-100 dark:bg-slate-900/60 py-1.5 px-3.5 rounded-full inline-block">
            Copyright © 2026 Karat Poly Technic College • Academic Planning Division
          </p>
        </footer>

      </div>

    </div>
  );
}
