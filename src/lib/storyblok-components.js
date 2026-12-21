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
import AccordionGroup from "@/storyblok/AccordionGroup";
import ThumbnailCard from "@/storyblok/ThumbnailCard";
import Grid from "@/storyblok/Grid";
import LinkBlok from "@/storyblok/LinkBlok";
import AudioCard from "@/storyblok/AudioCard";
import Table from "@/storyblok/Table";
import AccordionCard from "@/storyblok/AccordionCard";
import FeaturedCard from "@/storyblok/FeaturedCard";
import SectionWrapper from "@/storyblok/SectionWrapper";
import SubMenuItem from "@/storyblok/SubMenuItem";
import Footer from "@/storyblok/Footer";
import FooterLocation from "@/storyblok/FooterLocation";
import FooterLink from "@/storyblok/FooterLink";
import LogoList from "@/storyblok/LogoList";
import FeaturedDoctorCard from "@/storyblok/FeaturedDoctorCard.jsx/FeaturedDoctorCard";
import TreatmentCard from "@/storyblok/TreatmentCard";
import TwoColumns from "@/storyblok/TwoColumns";
import ImageCard from "@/storyblok/ImageCard";
import StatItem from "@/storyblok/StatItem";
import CardPresentation from "@/storyblok/CardPresentation";
import CardPublication from "@/storyblok/CardPublication";
import SEO from "@/storyblok/SEO";
import Map from "@/storyblok/Map";
import Heading from "@/storyblok/Heading";
import SocialIcon from "@/storyblok/SocialIcon";
import { BasicCard } from "@/storyblok/BasicCard";
import HeaderItemMobile from "@/storyblok/HeaderItemMobile";
import AccordionContent from "@/storyblok/AccordionContent";
import MediaCard from "@/storyblok/MediaCard";
import LinkCard from "@/storyblok/LinkCard";
import SubHeading from "@/storyblok/SubHeading";
import IconText from "@/storyblok/IconText/IconText";
import CtaBanner from "@/storyblok/CtaBanner";
import SimpleDoctorCard from "@/storyblok/SimpleDoctorCard";
import HeadingGroup from "@/storyblok/HeadingGroup";
import CtaSection from "@/storyblok/CtaSection";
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
        accordion_content: AccordionContent,

      // Layouts
        column: Column, // deprecated
        columns: Columns, // deprecated
        grid: Grid,
        two_columns: asSection(TwoColumns), // also a section when placed in a page body

        hero: Hero,

      // bloks
        accordion_card: AccordionCard,
        accordion_group: AccordionGroup,
        audio_card: AudioCard,
        basic_card: BasicCard,
        button: Button,
        card: Card,
        card_presentation: CardPresentation,
        card_publication: CardPublication,
        cta_banner: asSection(CtaBanner),
        feature_banner: asSection(FeatureBanner),
        featured_card: asSection(FeaturedCard),
        featured_doctor_card: FeaturedDoctorCard,
        heading: Heading,
        image_card: ImageCard,
        heading_group: HeadingGroup,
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
        cta_section: CtaSection,
        link_card: LinkCard,
        rich_text: RichText,
        section_card: SectionCard,
        seo: SEO,
        simple_doctor_card: SimpleDoctorCard,
        social_icon: SocialIcon,
        stat: StatItem,
        subheading: SubHeading,
        table: Table,
        thumbnail_card: ThumbnailCard,
        treatment_card: TreatmentCard,

    // TEMPORARY: old technical names, kept while Storyblok renames them (content model
    // Phase 2). Remove once `npm run schema:pull` shows the new names.
        layout_2_columns: asSection(TwoColumns),
        mega_cta_banner: CtaSection,
        heading_section: HeadingGroup,
        card_treatment: TreatmentCard,
        card_featured_image: ImageCard,
        sub_section: AccordionContent,
        richtext: RichText,
        table_section: Table,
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
