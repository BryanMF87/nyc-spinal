import { useContext } from "react";
import { storyblokEditable } from "@storyblok/react";
import { HeroBannerContext } from "./Heading";

export default function SubHeading({ blok }) {

  const {
    title,
    size,
    color,
  } = blok

  const sizeClass = {
    sm: 'text-base',
    md: 'text-base md:text-lg',
    lg: 'text-lg md:text-2xl',
    xl: 'text-xl md:text-3xl'
  }
  // One step larger on phones inside a Hero banner (see HeroBannerContext)
  if (useContext(HeroBannerContext)) sizeClass.lg = 'text-xl md:text-2xl'

  return <span {...storyblokEditable(blok)} className={`${sizeClass[size]} ${color}`}>{title}</span>
}