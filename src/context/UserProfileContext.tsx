"use client";
import React,{createContext,useContext,useEffect,useMemo,useState}from"react";
import{createSupabaseBrowserClient}from"@/lib/supabase/client";
export interface UserProfile{fullName:string;firstName:string;role:string;initials:string;isAuthenticated:boolean;}
interface Ctx{profile:UserProfile;updateProfile:(fullName:string,role?:string)=>void;}
const KEY="orbistone_user_profile_v1";
function makeProfile(name:string,role="Analyst",isAuthenticated=false):UserProfile{const clean=name.trim()||"Analyst";const parts=clean.split(/\s+/).filter(Boolean);const firstName=parts[0]||"Analyst";const initials=parts.length>=2?`${parts[0][0]}${parts[parts.length-1][0]}`.toUpperCase():clean.slice(0,2).toUpperCase();return{fullName:clean,firstName,role:role.trim()||"Analyst",initials,isAuthenticated};}
const DEF=makeProfile("Ilyosbek Musaboev","Financial Analyst");
const UserProfileContext=createContext<Ctx>({profile:DEF,updateProfile:()=>{}});
export function UserProfileProvider({children}:{children:React.ReactNode}){const[profile,setProfile]=useState<UserProfile>(DEF);useEffect(()=>{try{const s=window.localStorage.getItem(KEY);if(s){const p=JSON.parse(s);if(p.fullName)setProfile(makeProfile(p.fullName,p.role||"Analyst"));}}catch{}const sb=createSupabaseBrowserClient();if(sb){sb.auth.getUser().then(({data})=>{if(!data?.user)return;const m=data.user.user_metadata??{};const n=m.full_name||m.name||data.user.email?.split("@")[0]||"Analyst";setProfile(makeProfile(n,m.role||"Analyst",true));});}},[]);const updateProfile=(fullName:string,role="Analyst")=>{const next=makeProfile(fullName,role,profile.isAuthenticated);setProfile(next);try{window.localStorage.setItem(KEY,JSON.stringify({fullName:next.fullName,role:next.role}));}catch{}};const value=useMemo(()=>({profile,updateProfile}),[profile]);return<UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;}
export function useUserProfile(){return useContext(UserProfileContext);}
