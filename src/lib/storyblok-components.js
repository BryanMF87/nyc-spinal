"use client";
// Storyblok blok name -> React component. Moved from the CRA src/index.js unchanged.
// storyblokInit runs here in the browser bundle WITHOUT an access token or apiPlugin:
// all fetching happens on the server. It only registers components and, inside the
// Visual Editor, loads the live-editing bridge.
import { storyblokInit } from "@storyblok/react";
import Hero from "@/storyblok/Hero";
import ServicesGrid from "@/storyblok/ServicesGrid";
import AboutOurPractice from "@/templates/About";
import AllConditions from "@/templates/AllConditions";
import AllProcedures from "@/templates/AllProcedures";
import AppointmentPage from "@/templates/Appointment";
import AccessibilityStatement from "@/templates/AccessibilityStatement";
import ContactPage from "@/templates/Contact";
import ConditionTemplate from "@/storyblok/ConditionTemplate";
import ProcedureTemplate from "@/storyblok/ProcedureTemplate";
import Spine101 from "@/templates/Spine101";
import Section1557Statement from "@/templates/Section1557";
import PrivacyPractice from "@/templates/PrivacyPractice";
import PrivacyPolicy from "@/templates/PrivacyPolicy";
import BeforeYourVisit from "@/templates/PrepareForVisit";
import NoSurprisesAct from "@/templates/NoSurprisesAct";
import MISS from "@/templates/MISS";
import Page from "@/storyblok/Page";
import Banner from "@/storyblok/Banner";
import Column from "@/storyblok/Column";
import Columns from "@/storyblok/Columns";
import InfoCard from "@/storyblok/InfoCard";
import InsuranceAndForms from "@/templates/InsuranceForms";
import BookPage from "@/templates/GotYourBack";
import OurPhysicians from "@/templates/OurPhysicians";
import MeetDrShah from "@/templates/MeetDrShah";
import Section from "@/storyblok/Section";
import Header from "@/storyblok/Header";
import HeaderItem from "@/storyblok/HeaderItem";
import Card from "@/storyblok/Card";
import RichText from "@/storyblok/RichText";
import Button from "@/storyblok/Button";
import IconifyIcon from "@/storyblok/IconifyIcon";
import Section2ColAsym from "@/storyblok/Section2ColAsym";
import HeroBanner from "@/storyblok/HeroBanner";
import AccordionGroup from "@/storyblok/AccordianGroup";
import ThumbnailCard from "@/storyblok/ThumbnailCard";
import Grid from "@/storyblok/Grid";
import LinkBlok from "@/storyblok/LinkBlok";
import AudioCard from "@/storyblok/AudioCard";
import TableSection from "@/storyblok/TableSection";
import Section1Col from "@/storyblok/Section1Col";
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
import RufflePlayer from "@/storyblok/RufflePlayer";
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

export const components = {

    // global components
      footer: Footer,
      footer_link: FooterLink,
      footer_location: FooterLocation,
      header: Header,
      header_item: HeaderItem,
      sub_menu_item: SubMenuItem,
      page: Page,

    // page template components - depreciating
      about_page: AboutOurPractice,
      accessibility_page: AccessibilityStatement,
      appointment_page: AppointmentPage,
      before_your_visit: BeforeYourVisit,
      condition: ConditionTemplate,
      conditions_page: AllConditions,
      contact_page: ContactPage,
      dr_shah: MeetDrShah,
      got_your_back_page: BookPage,
      insurance_page: InsuranceAndForms,
      miss_page: MISS,
      no_surprises_act: NoSurprisesAct,
      our_doctors: OurPhysicians,
      privacy_policy_page: PrivacyPolicy,
      privacy_practice_page: PrivacyPractice,
      procedure: ProcedureTemplate,
      procedures_page: AllProcedures,
      spine_101_page: Spine101,
      section_1557_page: Section1557Statement,


    // Page building components

      // Sections
        section: Section, // depreciating
        section_1_col: Section1Col, // depreciating
        section_wrapper: SectionWrapper,
        section_2_col_uneven: Section2ColAsym, // depreciating
        sub_section: SubSection, // depreciating

      // Layouts
        column: Column, // depreciating
        columns: Columns, // depreciating
        grid: Grid,
        layout_2_columns: Layout2Columns,

        hero: Hero,
        services_grid: ServicesGrid,

      // bloks
        accordion_card: AccordionCard,
        accordion_group: AccordionGroup,
        audio_card: AudioCard,
        banner: Banner,
        basic_card: BasicCard,
        button: Button,
        card: Card,
        card_featured_image: CardFeaturedImage,
        card_presentation: CardPresentation,
        card_publication: CardPublication,
        card_treatment: CardTreatment,
        cta_banner: CtaBanner,
        feature_banner: FeatureBanner,
        featured_card: FeaturedCard,
        featured_doctor_card: FeaturedDoctorCard,
        heading: Heading,
        heading_section: HeadingSection,
        header_item_mobile: HeaderItemMobile,
        hero_banner: HeroBanner,
        icon: IconifyIcon,
        icon_text: IconText,
        info_card: InfoCard,
        link: LinkBlok,
        list_item: ListItem,
        logo_list: LogoList,
        map: Map,
        media_block: MediaBlock,
        media_card: MediaCard,
        mega_cta_banner: MegaCTABanner,
        link_card: LinkCard,
        richtext: RichText,
        ruffle_player: RufflePlayer,
        section_card: SectionCard,
        seo: SEO,
        simple_doctor_card: SimpleDoctorCard,
        social_icon: SocialIcon,
        stat: StatItem,
        subheading: SubHeading,
        table_section: TableSection,
        thumbnail_card: ThumbnailCard,
};

storyblokInit({ components });
