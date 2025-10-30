"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Award,
  BarChart3,
  Bell,
  Calendar,
  ChevronRight,
  Clipboard,
  FileText,
} from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex flex-col min-h-screen">
      <section>
        <HeroSection />
        <Features />
        <CallToAction />
      </section>
    </main>
  );
}

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-24 lg:py-32">
      <div className="absolute inset-0 bg-red-600/10 mix-blend-multiply"></div>
      <div className="absolute right-0 top-0 -mt-16 opacity-20">
        <svg
          width="800"
          height="800"
          viewBox="0 0 800 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M400 0C400 0 440 60 520 100C600 140 660 160 700 240C740 320 740 400 700 480C660 560 600 580 520 620C440 660 400 720 400 720C400 720 360 660 280 620C200 580 140 560 100 480C60 400 60 320 100 240C140 160 200 140 280 100C360 60 400 0 400 0Z"
            fill="url(#paint0_radial)"
          />
          <defs>
            <radialGradient
              id="paint0_radial"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(400 360) rotate(90) scale(360)"
            >
              <stop stopColor="#FF4D4D" />
              <stop offset="1" stopColor="#FF4D4D" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center">
          <div className="lg:w-1/2 mb-10 lg:mb-0">
            <div className="inline-block px-3 py-1 bg-red-600/20 backdrop-blur-sm rounded-full text-red-100 font-medium text-sm mb-6 border border-red-500/30">
              <span className="mr-1">🔥</span> Fire Industry Professional Development
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white leading-tight">
              Track Your CPD <span className="text-red-500">Effortlessly</span>
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-xl">
              A system that automatically tracks, records, and manages CPD activities for
              professionals in fire safety, firefighting, or related fields.
            </p>
            <div className="flex flex-col sm:flex-row gap-5">
              <Link
                href="/auth/register"
                className="px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-medium text-lg rounded-lg transition-all duration-300 transform hover:translate-y-[-3px] hover:shadow-xl text-center flex items-center justify-center group"
              >
                Get Started
                <ChevronRight className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/auth/login"
                className="px-8 py-4 bg-transparent hover:bg-white/10 text-white border-2 border-white/30 font-medium text-lg rounded-lg transition-all duration-300 text-center hover:border-white/50 hover:shadow-lg"
              >
                Sign In
              </Link>
            </div>
          </div>
          <div className="lg:w-1/2 flex justify-center">
            <div className="relative w-full max-w-xl">
              <div className="absolute -inset-0.5 bg-red-600 rounded-2xl blur opacity-30 animate-pulse"></div>
              <div className="relative bg-gray-900 rounded-2xl overflow-hidden border border-gray-700">
                <Image
                  src="/images/dashboard.png"
                  alt="Dashboard"
                  width={600}
                  height={480}
                  className="rounded-t-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Features = () => {
  return (
    <section className="py-20 bg-white" id="features">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center mb-4">
            <span className="h-px w-12 bg-red-500" />
            <span className="mx-4 text-red-600 font-semibold tracking-wider">
              FEATURES
            </span>
            <span className="h-px w-12 bg-red-500" />
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-gray-900 leading-tight">
            Everything Fire Safety <span className="text-red-600">Professionals</span>{" "}
            Need
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our platform provides all the tools you need to track, manage, and report your
            continuing professional development activities with ease.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 transition-all duration-300 hover:shadow-xl hover:border-red-100 group h-full flex flex-col">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 transform transition-transform group-hover:rotate-3 group-hover:scale-110">
              <Clipboard className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-red-600 transition-colors">
              CPD Points Tracking
            </h3>
            <p className="text-gray-600 flex-grow">
              Real-time tracker of your CPD points with visual progress indicators and
              detailed breakdowns by category.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 transition-all duration-300 hover:shadow-xl hover:border-red-100 group h-full flex flex-col">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 transform transition-transform group-hover:rotate-3 group-hover:scale-110">
              <BarChart3 className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-red-600 transition-colors">
              Activity Tracking
            </h3>
            <p className="text-gray-600 flex-grow">
              Record all your professional development activities in one place with
              automated categorization and point calculation.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 transition-all duration-300 hover:shadow-xl hover:border-red-100 group h-full flex flex-col">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 transform transition-transform group-hover:rotate-3 group-hover:scale-110">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-red-600 transition-colors">
              AI Assistant
            </h3>
            <p className="text-gray-600 flex-grow">
              Intelligent AI chatbot for historical queries, recommendations, and guidance
              on CPD requirements and opportunities.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 transition-all duration-300 hover:shadow-xl hover:border-red-100 group h-full flex flex-col">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 transform transition-transform group-hover:rotate-3 group-hover:scale-110">
              <Calendar className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-red-600 transition-colors">
              Course/Event Integration
            </h3>
            <p className="text-gray-600 flex-grow">
              Automatic synchronization with Fire Industry Academy (FIA) events and other
              approved training providers.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 transition-all duration-300 hover:shadow-xl hover:border-red-100 group h-full flex flex-col">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 transform transition-transform group-hover:rotate-3 group-hover:scale-110">
              <Bell className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-red-600 transition-colors">
              Smart Reminders
            </h3>
            <p className="text-gray-600 flex-grow">
              Personalized notifications to keep you on track with your CPD goals and
              deadlines for maximum compliance.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 transition-all duration-300 hover:shadow-xl hover:border-red-100 group h-full flex flex-col">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 transform transition-transform group-hover:rotate-3 group-hover:scale-110">
              <Award className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 group-hover:text-red-600 transition-colors">
              Certification Management
            </h3>
            <p className="text-gray-600 flex-grow">
              Store, track, and manage all your professional certifications and licenses
              in one secure location.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

const CallToAction = () => {
  return (
    <section className="py-20 bg-gradient-to-br from-red-900 via-red-800 to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-red-600/10 mix-blend-multiply" />
      <div className="absolute right-0 bottom-0 -mr-16 opacity-20">
        <svg
          width="600"
          height="600"
          viewBox="0 0 800 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M400 0C400 0 440 60 520 100C600 140 660 160 700 240C740 320 740 400 700 480C660 560 600 580 520 620C440 660 400 720 400 720C400 720 360 660 280 620C200 580 140 560 100 480C60 400 60 320 100 240C140 160 200 140 280 100C360 60 400 0 400 0Z"
            fill="url(#paint1_radial)"
          />
          <defs>
            <radialGradient
              id="paint1_radial"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(400 360) rotate(90) scale(360)"
            >
              <stop stopColor="#FF4D4D" />
              <stop offset="1" stopColor="#FF4D4D" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white leading-tight">
            Ready to Simplify Your CPD Management?
          </h2>
          <p className="text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
            Get started with CPD Auto today and take the hassle out of tracking, managing,
            and reporting your professional development activities.
          </p>
          <div className="flex flex-col sm:flex-row gap-5 justify-center">
            <Link
              href="/auth/register"
              className="px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-medium text-lg rounded-lg transition-all duration-300 transform hover:translate-y-[-3px] hover:shadow-xl text-center flex items-center justify-center group"
            >
              Get Started
              <ChevronRight className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/contact"
              className="px-8 py-4 bg-transparent hover:bg-white/10 text-white border-2 border-white/30 font-medium text-lg rounded-lg transition-all duration-300 text-center hover:border-white/50 hover:shadow-lg"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
