import { InstagramIcon, MailIcon, TwitterIcon } from "@/lib/svgs/landing";
import { LEGAL_CONTACT } from "@/components/legal/contact";
import { FooterModels } from "./footer-models/footer-models";
import { PendingLink } from "./pending-link";
import React from "react";
import Link from "next/link";
import { AppRoutes } from "@/lib/routes";

const SOCIAL_LINK = "flex size-11 items-center justify-center lg:size-auto";

const Footer = () => {
  return (
    // The padding keeps the content off the screen edges until it's narrower
    // than the viewport
    // flow-root keeps the content's margins inside the black, instead of
    // collapsing through the footer's edges
    <footer className="flow-root bg-[#0B0B0B] px-4 sm:px-6">
      <div className="max-w-287.75 mx-auto mt-16 mb-16 lg:mt-30.5 lg:mb-38.75">
        {/* Stacked on phones and tablets: the about text, then Resources and the
            icons side by side. From lg, all three in one row. */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="font-medium text-lg text-white pb-4 font-allo tracking-[-0.48px]">
              Cheq
            </h2>
            <div className="max-w-146.25">
              <p className="tracking-[-0.065px] text-sm text-[#8C8C8C] font-inter leading-5">
                Cheq was born from a simple idea: competition is more
                interesting when there&apos;s something on the line. Built by
                Deji, Kuro, and Stephen of Rndr Realm, Cheq brings a new
                dimension to friendly rivalries, giving friends and competitors
                a place to challenge one another, make wagers, and settle the
                score. Designed around the social nature of competition, Cheq
                makes peer-to-peer wagering feel accessible, intuitive, and
                engaging. Whether it&apos;s a friendly challenge or a rivalry
                that&apos;s been brewing for a while, Cheq gives every matchup a
                little more meaning.
              </p>
              <p className="tracking-[-0.065px] text-sm text-[#8C8C8C] font-inter ">
                Built with curiosity, crafted with intention, and made for the
                thrill of the challenge.
              </p>
            </div>
          </div>
          {/* lg:contents makes these two direct children of the row above */}
          <div className="flex items-start justify-between lg:contents">
            <div>
              <h2 className="font-medium font-inter text-sm text-white leading-5 tracking-[-0.065px] pb-3">
                Resources
              </h2>
              <ul className="flex flex-col gap-3">
                <li>
                  <Link
                    href={AppRoutes.terms.path}
                    className="text-white/90 leading-5 tracking-[-0.065px] font-inter text-sm hover:text-white"
                  >
                    Terms
                  </Link>
                </li>
                <li>
                  <Link
                    href={AppRoutes.privacy.path}
                    className="text-white/90 leading-5 tracking-[-0.065px] font-inter text-sm hover:text-white"
                  >
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link
                    href={AppRoutes.changelog.path}
                    className="text-white/90 leading-5 tracking-[-0.065px] font-inter text-sm hover:text-white"
                  >
                    Changelog
                  </Link>
                </li>
              </ul>
            </div>

            {/* Each icon gets a 44px hit area on touch screens, ready for when
                they're links; the negative margin keeps the last icon lined up
                with the content's right edge */}
            <div className="flex items-center -mr-3.5 -mt-3 lg:m-0 lg:gap-3.5">
              <PendingLink label="Cheq on X" className={SOCIAL_LINK}>
                <TwitterIcon />
              </PendingLink>
              <PendingLink label="Cheq on Instagram" className={SOCIAL_LINK}>
                <InstagramIcon />
              </PendingLink>
              <a
                href={`mailto:${LEGAL_CONTACT}`}
                aria-label={`Email Cheq at ${LEGAL_CONTACT}`}
                className={SOCIAL_LINK}
              >
                <MailIcon />
              </a>
            </div>
          </div>
        </div>

        {/* The legal text, then the models; side by side from lg */}
        <div className="mt-16 sm:mt-24 lg:mt-70 flex flex-col gap-10 lg:flex-row lg:items-end lg:gap-38.5">
          <div>
            <p className="text-xs leading-3.75 text-[#8C8C8C]">
              Cheq is a technology and skill-based gaming platform, not a bank
              or licensed financial institution. Funds held in your Cheq wallet
              are subject to our{" "}
              <Link
                href={AppRoutes.terms.path}
                className="font-medium text-white underline"
              >
                Terms of Service
              </Link>{" "}
              and are not insured against match losses. Participation is
              strictly limited to users 18 years of age or older in eligible
              jurisdictions.{" "}
            </p>
            <p className="text-xs leading-3.75 text-[#8C8C8C] py-6">
              Credits are the platform&apos;s unit of value, used to participate
              in peer-to-peer (PvP) wagers and settle outcomes between users.
              Credits maintain a 1:1 value relative to USD and are exchangeable
              for US dollars, subject to applicable platform terms, eligibility
              requirements, and local regulations. Participation involves risk.
              Users are responsible for their wagering activity and should only
              participate where legally permitted.
            </p>
            <p className="text-xs leading-3.75 text-[#8C8C8C] pt-6">
              <span className="font-medium text-white">Beta Notice: </span>The
              platform is currently in beta. Features, credit allocation,
              wagering rules, and functionality may change as we continue to
              develop and improve the service.
            </p>
          </div>

          <FooterModels />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
