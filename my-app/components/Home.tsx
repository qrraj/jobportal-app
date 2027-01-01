import { TrendingUp } from "lucide-react";
import Link from "next/link";
import React from "react";

const Home = () => {
  return (
    <section className="relative overflow-hidden bg-secondary">
      {/* <div className="absolute inset-0 opcacity-50">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full blur-3xl background-blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
      </div> */}
      <div className="container mx-auto px-5 py-16 relative z-10">
        <div className="flex flex-col-reverse md:flex-row items-center gap-12 md:gap-16">
          <div className="flex-1 flex flex-col items-center md:item-start text-center md:text-left space-y-6">
            {/* badge */}
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full border backdrop-blur-sm">
              <TrendingUp size={16} className="text-blue-600" />
              <span className="text-sm font-medium">
                #1 Job Platform in India
              </span>
            </div>
            {/* main heading */}
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white">
              Find over 1,000+ jobs and internships from top companies at{" "}
              <span className="inline-block">
                Talent <span className="text-red-500">Acquire</span>
              </span>
            </h1>
            {/* description */}
            <p className="text-lg md:text-xl leading-relaxed text-gray-600 dark:text-gray-300">
              best platform to find your dream job and internships. We provide a
              wide range of opportunities from top companies across various
              industries. Start your career journey with us today!
            </p>
            {/* stats */}
            <div className="flex flex-wrap justify-content gap-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  1,000+
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Jobs Available
                </p>
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  500+
                </h2>
                <p className="text-gray-600 dark:text-gray-300">Companies</p>
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  10,000+
                </h2>
                <p className="text-gray-600 dark:text-gray-300">Internships</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Link href={"/jobs"}>
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300">
                  Explore Jobs
                </button>
              </Link>
              <Link href="/about">
                <button className="bg-transparent hover:bg-gray-100 text-blue-600 hover:text-blue-800 font-bold py-3 px-6 rounded-lg border border-blue-600 transition duration-300">
                  Learn More
                </button>
              </Link>
            </div>
            {/* trust indicator section */}
            <div className="flex items-center gap-2 text-sm opacity-60 pt-4">
              <span>Free to use</span>
              <span>|</span>
              <span>Verified Employers</span>
              <span>|</span>
              <span>Secure Platform</span>
            </div>
            {/* image section */}
            <div className="pt-8">
              <img
                src="/jp.png"
                alt="Homepage"
                className="rounded-lg shadow-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Home;
