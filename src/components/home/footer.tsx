import { FooterAvatar, InstagramIcon, TwitterIcon } from "@/lib/svgs/landing";
import Link from "next/link";
import React from "react";

const SOCIAL_LINK = "flex size-11 items-center justify-center lg:size-auto";

const Footer = () => {
  return (
    // The padding keeps the content off the screen edges until it's narrower
    // than the viewport
    <footer className="bg-[#0B0B0B] px-4 sm:px-6">
      <div className="max-w-287.75 mx-auto mt-16 mb-16 lg:mt-30.5 lg:mb-38.75">
        {/* Stacked on phones and tablets: the about text, then Resources and the
            icons side by side. From lg, all three in one row. */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="font-medium text-lg text-white pb-4 font-allo tracking-[-0.48px]">
              Cheq
            </p>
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
              <h3 className="font-medium font-inter text-sm text-white leading-5 tracking-[-0.065px] pb-3">
                Resources
              </h3>
              <ul className="flex flex-col gap-3">
                <li>
                  <Link
                    href="#"
                    className="text-white/90 leading-5 tracking-[-0.065px] font-inter text-sm"
                  >
                    Terms
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="text-white/90 leading-5 tracking-[-0.065px] font-inter text-sm"
                  >
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link
                    href="#"
                    className="text-white/90 leading-5 tracking-[-0.065px] font-inter text-sm"
                  >
                    Changelog
                  </Link>
                </li>
              </ul>
            </div>

            {/* On touch screens each icon gets a 44px hit area; the negative margin
                keeps the last icon lined up with the content's right edge */}
            <div className="flex items-center -mr-3.5 -mt-3 lg:m-0 lg:gap-3.5">
              <Link href="#" className={SOCIAL_LINK}>
                <TwitterIcon />
              </Link>
              <Link href="#" className={SOCIAL_LINK}>
                <InstagramIcon />
              </Link>
            </div>
          </div>
        </div>

        {/* The legal text, then the avatars; side by side from lg */}
        <div className="mt-16 sm:mt-24 lg:mt-70 flex flex-col gap-10 lg:flex-row lg:items-end lg:gap-38.5">
          <div>
            <p className="text-xs leading-3.75 text-[#8C8C8C]">
              Cheq is a technology and skill-based gaming platform, not a bank
              or licensed financial institution. Funds held in your Cheq wallet
              are subject to our{" "}
              <Link href="#" className="font-medium text-white underline">
                Terms of Service{" "}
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

          <div className="flex items-center gap-1">
            {new Array(4).fill(0).map((_, i) => (
              <FooterAvatar key={i} />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
