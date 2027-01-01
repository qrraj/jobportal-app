"use client";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Home,
  Info,
  LogOut,
  Menu,
  User,
  User2,
  X,
} from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Separator } from "@base-ui/react/separator";
import { ModeToggle } from "./modeToggle";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };
  const isAuth = false;
  const logoutHandler = () => {};
  return (
    <nav
      className="z-50 shadow-md sticky top-0 bg-background/80 backdrop-blur-md
  "
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href={"/"} className="flex items-center gap-1 group">
              <div className="text-2xl font-bold tracking-tight">
                <span className="bg-linear-to-r from-blue-500 to-blue-800 bg-clip-text text-transparent">
                  Talent
                </span>
                <span className="text-red-500">Acquire</span>
              </div>
            </Link>
          </div>

          {/* desktop navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href={"/"}>
              <Button
                variant={"ghost"}
                className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
              >
                <Home size={16} /> Home
              </Button>
            </Link>

            <Link href={"/jobs"}>
              <Button
                variant={"ghost"}
                className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
              >
                <Briefcase size={16} /> Jobs
              </Button>
            </Link>

            <Link href={"/about"}>
              <Button
                variant={"ghost"}
                className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
              >
                <Info size={16} /> About
              </Button>
            </Link>
            {isAuth ? (
              <Popover>
                <PopoverTrigger>
                  <Avatar
                    className="h-9 w-9 ring-2 ring-offset-2 ring-offset-background
                       ring-blue-500/20 cursor-pointer hover:ring-blue-500/40 transition-all duration-300"
                  >
                    <AvatarFallback className="bg-blue-100 dark:bg-blue-900 text-white-600">
                      Login
                    </AvatarFallback>
                  </Avatar>
                </PopoverTrigger>
                <PopoverContent className="w-48">
                  <div>
                    <p className="p-2 text-sm">John Doe</p>
                    <p className="p-2 text-sm">john.doe@example.com</p>
                  </div>
                  <Separator />
                  <Link href={"/account"}>
                    <Button variant={"ghost"} className="w-full justify-start">
                      Profile
                    </Button>
                  </Link>
                  <Button
                    variant={"destructive"}
                    className="w-full justify-start"
                    onClick={logoutHandler}
                  >
                    Logout
                  </Button>
                </PopoverContent>
              </Popover>
            ) : (
              <Link href={"/login"}>
                {" "}
                <Button className="flex items-center gap-1 text-sm font-medium hover:text-blue-500">
                  {" "}
                  <User size={16} /> Sign In{" "}
                </Button>{" "}
              </Link>
            )}
            <ModeToggle />
          </div>
          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center gap-3 ">
            <ModeToggle />
            <button
              onClick={toggleMenu}
              className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
            >
              {isOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
      </div>
      {/* mobile view */}
      <div
        className={`md:hidden border-t overflow-hidden  ${
          isOpen ? "max-h-96" : "max-h-0"
        }`}
      >
        <div className="flex flex-col items-center gap-2 py-2 px-3 transition-all duration-300">
          <Link href={"/"} onClick={toggleMenu}>
            <Button
              variant={"ghost"}
              className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
            >
              <Home size={16} /> Home
            </Button>
          </Link>

          <Link href={"/jobs"} onClick={toggleMenu}>
            <Button
              variant={"ghost"}
              className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
            >
              <Briefcase size={16} /> Jobs
            </Button>
          </Link>

          <Link href={"/about"} onClick={toggleMenu}>
            <Button
              variant={"ghost"}
              className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
            >
              {" "}
              <Info size={16} /> About
            </Button>
          </Link>
          {!isAuth ? (
            <Link href={"/login"} onClick={toggleMenu}>
              <Button
                variant={"ghost"}
                className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
              >
                <User size={16} /> Sign In
              </Button>
            </Link>
          ) : (
            <>
              <Link href={"/profile"} onClick={toggleMenu}>
                <Button
                  variant={"ghost"}
                  className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
                >
                  {" "}
                  <User2 size={16} /> Profile
                </Button>
              </Link>
              <Button
                variant={"destructive"}
                className="flex items-center gap-1 text-sm font-medium hover:text-blue-500"
                onClick={() => {
                  logoutHandler(), toggleMenu();
                }}
              >
                <LogOut size={16} /> Logout
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
