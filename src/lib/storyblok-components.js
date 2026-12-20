"use client";
// Storyblok blok name -> React component. Moved from the CRA src/index.js unchanged.
// storyblokInit runs here in the browser bundle WITHOUT an access token or apiPlugin:
// all fetching happens on the server. It only registers components and, inside the
// Visual Editor, loads the live-editing bridge.
import { storyblokInit } from "@storyblok/react";
import { withBlokBoundary, MissingBlok } from "@/storyblok/BlokErrorBoundary";
import Hero from "@/storyblok/Hero";
import AllConditions from "@/templates/AllConditions";
import AllProcedures from "@/templates/AllProcedures";
import AppointmentPage from "@/templates/Appointment";
import ConditionTemplate from "@/storyblok/ConditionTemplate";
import ProcedureTemplate from "@/storyblok/ProcedureTemplate";
import Page from "@/storyblok/Page";
import Column from "@/storyblok/Column";
import Columns from "@/storyblok/Columns";
import Header from "@/storyblok/Header";
import HeaderItem from "@/storyblok/HeaderItem";
import Card from "@/storyblok/Card";
import RichText from "@/storyblok/RichText";
import Button from "@/storyblok/Button";
import IconifyIcon from "@/storyblok/IconifyIcon";
import HeroBanner from "@/storyblok/HeroBanner";
import AccordionGroup from "@/storyblok/AccordianGroup";
import ThumbnailCard from "@/storyblok/ThumbnailCard";
import Grid from "@/storyblok/Grid";
import LinkBlok from "@/storyblok/LinkBlok";
import AudioCard from "@/storyblok/AudioCard";
import TableSection from "@/storyblok/TableSection";
import AccordionCard from "@/storyblok/AccordionCard";
import FeaturedCard from "@/storyblok/FeaturedCard";
import SectionWrapper from "@/storyblok/SectionWrapper";
import SubMenuItem from "@/storyblok/SubMenuItem";
import Footer from "@/storyblok/Footer";
import FooterLocation from "@/storyblok/FooterLocation";
import FooterLink from "@/storyblok/FooterLink";
import LogoList from "@/storyblok/LogoList";
import FeaturedDoctorCard from "@/storyblok/FeaturedDoctorCard.jsx/FeaturedDoctorCard";
import CardTreatment from "@/storyblok/CardTreatment";
import Layout2Columns from "@/storyblok/Layout2Columns";
import CardFeaturedImage from "@/storyblok/CardFeaturedImage";
import StatItem from "@/storyblok/StatItem";
import CardPresentation from "@/storyblok/CardPresentation";
import CardPublication from "@/storyblok/CardPublication";
import SEO from "@/storyblok/SEO";
import Map from "@/storyblok/Map";
import Heading from "@/storyblok/Heading";
import SocialIcon from "@/storyblok/SocialIcon";
import { BasicCard } from "@/storyblok/BasicCard";
import HeaderItemMobile from "@/storyblok/HeaderItemMobile";
import SubSection from "@/storyblok/SubSection";
import MediaCard from "@/storyblok/MediaCard";
import LinkCard from "@/storyblok/LinkCard";
import SubHeading from "@/storyblok/SubHeading";
import IconText from "@/storyblok/IconText/IconText";
import CtaBanner from "@/storyblok/CTABanner";
import SimpleDoctorCard from "@/storyblok/SimpleDoctorCard";
import HeadingSection from "@/storyblok/HeadingSection";
import MegaCTABanner from "@/storyblok/MegaCTABanner";
import FeatureBanner from "@/storyblok/FeatureBanner";
import ListItem from "@/storyblok/ListItem";
import MediaBlock from "@/storyblok/MediaBlock";
import SectionCard from "@/storyblok/SectionCard";
import CardGrid from "@/storyblok/CardGrid";
import { asSection } from "@/storyblok/SectionShell";

const rawComponents = {

    // global components
      footer: Footer,
      footer_link: FooterLink,
      footer_location: FooterLocation,
      header: Header,
      header_item: HeaderItem,
      sub_menu_item: SubMenuItem,
      page: Page,

    // legacy page templates still used by stories (conditions/procedures lists; the draft "appointment" story)
      appointment_page: AppointmentPage,
      condition: ConditionTemplate,
      conditions_page: AllConditions,
      procedure: ProcedureTemplate,
      procedures_page: AllProcedures,


    // Page building components

      // Sections
        section_wrapper: SectionWrapper,
        card_grid: CardGrid,
        sub_section: SubSection, // deprecated

      // Layouts
        column: Column, // deprecated
        columns: Columns, // deprecated
        grid: Grid,
        layout_2_columns: asSection(Layout2Columns), // also a section when placed in a page body

        hero: Hero,

      // bloks
        accordion_card: AccordionCard,
        accordion_group: AccordionGroup,
        audio_card: AudioCard,
        basic_card: BasicCard,
        button: Button,
        card: Card,
        card_featured_image: CardFeaturedImage,
        card_presentation: CardPresentation,
        card_publication: CardPublication,
        card_treatment: CardTreatment,
        cta_banner: asSection(CtaBanner),
        feature_banner: asSection(FeatureBanner),
        featured_card: asSection(FeaturedCard),
        featured_doctor_card: FeaturedDoctorCard,
        heading: Heading,
        heading_section: HeadingSection,
        header_item_mobile: HeaderItemMobile,
        hero_banner: HeroBanner,
        icon: IconifyIcon,
        icon_text: IconText,
        link: LinkBlok,
        list_item: ListItem,
        logo_list: asSection(LogoList, { gap: true }),
        map: Map,
        media_block: MediaBlock,
        media_card: MediaCard,
        mega_cta_banner: MegaCTABanner,
        link_card: LinkCard,
        richtext: RichText,
        section_card: SectionCard,
        seo: SEO,
        simple_doctor_card: SimpleDoctorCard,
        social_icon: SocialIcon,
        stat: StatItem,
        subheading: SubHeading,
        table_section: TableSection,
        thumbnail_card: ThumbnailCard,
};

// Every blok gets its own error boundary: one broken blok can't blank the page.
export const components = Object.fromEntries(
  Object.entries(rawComponents).map(([name, C]) => [name, withBlokBoundary(C, name)])
);

storyblokInit({
  components,
  // Unknown blok types: a notice in the Visual Editor, nothing for visitors.
  enableFallbackComponent: true,
  customFallbackComponent: MissingBlok,
});
