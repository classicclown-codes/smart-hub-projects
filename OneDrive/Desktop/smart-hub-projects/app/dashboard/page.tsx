"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, signOut } from "@/lib/supabase/auth";
import { User } from "@/types";
import Link from "next/link";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        router.push("/auth/login");
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    };

    loadUser();
  }, [router]);

  const handleLogout = async () => {
    await signOut();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      {/* Navigation */}
      <nav className="border-b border-gray-700 bg-gray-800/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-400">📚 Smart Hub</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-300">
              {user.first_name} {user.last_name}
            </span>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-white transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-4xl font-bold mb-2">Welcome, {user.first_name}! 👋</h2>
        <p className="text-gray-400 mb-12">
          {user.subscription_status === "active"
            ? "✨ Premium member - Enjoy unlimited access!"
            : "Start your free trial today"}
        </p>

        {/* Main Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Practice Questions */}
          <Link href="/dashboard/practice">
            <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700/50 hover:scale-105 transition cursor-pointer h-full">
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-xl font-semibold mb-2">Practice Questions</h3>
              <p className="text-gray-400 text-sm">
                Generate and solve AI-powered exam questions
              </p>
            </div>
          </Link>

          {/* Assignment Help */}
          <Link href="/dashboard/assignments">
            <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700/50 hover:scale-105 transition cursor-pointer h-full">
              <div className="text-5xl mb-4">💼</div>
              <h3 className="text-xl font-semibold mb-2">Assignment Help</h3>
              <p className="text-gray-400 text-sm">
                Get expert assistance from qualified specialists
              </p>
            </div>
          </Link>

          {/* AI Study Tools */}
          <Link href="/dashboard/ai-tools">
            <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700/50 hover:scale-105 transition cursor-pointer h-full">
              <div className="text-5xl mb-4">🤖</div>
              <h3 className="text-xl font-semibold mb-2">AI Study Tools</h3>
              <p className="text-gray-400 text-sm">
                Summarize, explain, and create flashcards instantly
              </p>
            </div>
          </Link>

          {/* Campus Marketplace */}
          <Link href="/dashboard/marketplace">
            <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700/50 hover:scale-105 transition cursor-pointer h-full">
              <div className="text-5xl mb-4">🏪</div>
              <h3 className="text-xl font-semibold mb-2">Marketplace</h3>
              <p className="text-gray-400 text-sm">
                Software, tutoring, jobs, and campus services
              </p>
            </div>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="mt-12 grid md:grid-cols-2 gap-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Recent Practice Sessions</h3>
            <p className="text-gray-400">
              No sessions yet. Start your first practice quiz!
            </p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Subscription Status</h3>
            <p className="text-gray-400 mb-4">
              Current Plan:{" "}
              <span className="text-blue-400 font-semibold">
                {user.subscription_status === "active" ? "Premium" : "Free"}
              </span>
            </p>
            {user.subscription_status !== "active" && (
              <button className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-lg font-semibold transition">
                Upgrade to Premium - ₦500/month
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
