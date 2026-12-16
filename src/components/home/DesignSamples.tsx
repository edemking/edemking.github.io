"use client";

import Image from "next/image";
import { useState } from "react";
import { PopIn } from "@/components/animations/PopIn";

/** Collage of client work used as evidence in the Design chapter. */
export default function DesignSamples() {
  const [loadCocoaAnim, setLoadCocoaAnim] = useState(false);

  return (
    <div className="group/samples lg:grayscale hover:grayscale-0 focus-within:grayscale-0 transition duration-700">
                <div className="py-3 grid grid-cols-12 gap-3">
                  <div className="col-span-12 lg:col-span-7">
                    <div className="grid grid-cols-12 gap-3">
                      <PopIn className="col-span-4 my-card p-4 w-full bg-surface flex justify-center">
                        <Image
                          className="transition ease-in-out duration-700 h-[2em] lg:h-[5em] w-auto"
                          src="/ulani.webp"
                          alt="Ulani Logo"
                          width={91}
                          height={96}
                          unoptimized
                        />
                      </PopIn>
                      <PopIn className="col-span-4 my-card p-4 w-full bg-surface flex justify-center">
                        <Image
                          className="transition ease-in-out duration-700 h-[2em] lg:h-[5em] w-auto"
                          src="/indigin.webp"
                          alt="Indigin Group Logo"
                          width={97}
                          height={98}
                          unoptimized
                        />
                      </PopIn>
                      <PopIn className="col-span-4 my-card p-4 w-full bg-surface flex justify-center">
                        <Image
                          className="transition ease-in-out duration-700 h-[2em] lg:h-[5em] w-auto"
                          src="/dwellys.webp"
                          alt="Dwellys Logo"
                          width={60}
                          height={90}
                          unoptimized
                        />
                      </PopIn>
                      <PopIn
                        className="col-span-12 relative my-card p-4 w-full bg-surface flex justify-center group/diba"
                        onMouseEnter={() => setLoadCocoaAnim(true)}
                        onTouchStart={() => setLoadCocoaAnim(true)}
                      >
                        <Image
                          className="transition relative ease-in-out duration-700 w-full h-auto group-hover/diba:hidden group-hover/diba:opacity-0"
                          src="/diba_foods.webp"
                          alt="Diba Foods Website"
                          width={640}
                          height={384}
                          unoptimized
                        />
                        <div className="rounded-xl overflow-hidden transition relative ease-in-out duration-700 w-full h-auto opacity-0 group-hover/diba:block group-hover/diba:opacity-100">
                          {loadCocoaAnim && (
                            <>
                              <Image
                                className="transition absolute ease-in-out duration-700 w-full h-full top-1 left-0"
                                src="/cocoa-fall-anim.webp"
                                alt="Diba Foods cocoa animation"
                                width={400}
                                height={225}
                                unoptimized
                              />
                              <Image
                                className="w-full h-auto relative"
                                src="/cocoa-fall.webp"
                                alt="Diba Foods Website"
                                width={600}
                                height={359}
                                unoptimized
                              />
                            </>
                          )}
                        </div>
                      </PopIn>
                      <PopIn className="group/item col-span-12 lg:col-span-8 h-auto lg:h-[18em] overflow-hidden my-card px-10 w-full bg-surface flex flex-col justify-center gap-1">
                        <Image
                          className="transition ease-in-out duration-300 w-full group-hover/item:-translate-y-5"
                          src="/indigin-website-snippet1.webp"
                          alt="Indigin Website Snippet 1"
                          width={800}
                          height={403}
                          unoptimized
                        />
                        <Image
                          className="transition ease-in-out duration-300 w-full group-hover/item:scale-130"
                          src="/indigin-website-banner.webp"
                          alt="Indigin Website Banner"
                          width={800}
                          height={514}
                          unoptimized
                        />
                        <Image
                          className="transition ease-in-out duration-300 w-full group-hover/item:translate-y-5"
                          src="/indigin-website-snippet2.webp"
                          alt="Indigin Website Snippet 2"
                          width={800}
                          height={361}
                          unoptimized
                        />
                      </PopIn>
                      <PopIn className="col-span-12 lg:col-span-4 my-card p-6 w-full bg-surface flex flex-col justify-center items-center">
                        <p className="uppercase text-sm text-muted-foreground text-center">
                          <span>More work below</span>
                          <svg
                            className="animate-bounce mt-3 mx-auto"
                            width="33"
                            height="32"
                            viewBox="0 0 33 32"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <mask
                              id="mask0_353_2625"
                              style={{ maskType: "luminance" }}
                              maskUnits="userSpaceOnUse"
                              x="0"
                              y="0"
                              width="33"
                              height="32"
                            >
                              <path
                                d="M32.0684 0H0.0683594V32H32.0684V0Z"
                                fill="currentColor"
                              />
                            </mask>
                            <g mask="url(#mask0_353_2625)">
                              <g opacity="0.228527">
                                <path
                                  d="M12.8662 10.9609L16.0859 13.3609L19.2709 10.9609"
                                  stroke="currentColor"
                                  strokeWidth="1.2268"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </g>
                            </g>
                          </svg>
                        </p>
                      </PopIn>
                    </div>
                  </div>
                  <div className="col-span-12 lg:col-span-5">
                    <div className="grid gap-3">
                      <PopIn className="my-card w-full h-[14em] overflow-hidden bg-surface">
                        <Image
                          className="transition ease-in-out duration-700 w-full h-auto rounded-tl-xl ml-auto transform translate-x-5 translate-y-5 hover:-translate-y-80"
                          src="/ulani_homepage.webp"
                          alt="Ulani Website"
                          width={480}
                          height={1651}
                          unoptimized
                        />
                      </PopIn>
                      <PopIn className="my-card w-full h-[10em] overflow-hidden bg-surface group-hover/samples:bg-[#6E25DB]">
                        <Image
                          className="transition ease-in-out px-8 duration-500 w-full h-auto rounded-xl transform translate-y-2 hover:-translate-y-60"
                          src="/hoot.webp"
                          alt="Hoot Website Page"
                          width={480}
                          height={876}
                          unoptimized
                        />
                      </PopIn>
                      <PopIn className="my-card w-full h-[18em] relative overflow-hidden bg-surface group-hover/samples:bg-[#0261D4] group/splitScroll">
                        <div className="absolute left-5 top-2 overflow-hidden h-[9em] w-full">
                          <Image
                            className="transition ease-in-out px-8 duration-500 w-full h-auto rounded-xl transform translate-y-2 group-hover/splitScroll:-translate-y-60"
                            src="/dwellys-website-snippet.webp"
                            alt="Dwellys Website Snippet"
                            width={480}
                            height={1297}
                            unoptimized
                          />
                        </div>
                        <div className="absolute right-5 bottom-2 overflow-hidden h-[9em] w-full">
                          <Image
                            className="transition ease-in-out px-8 duration-500 w-full h-auto rounded-xl transform -translate-y-90 group-hover/splitScroll:-translate-y-40"
                            src="/dwellys-website-snippet.webp"
                            alt="Dwellys Website Snippet"
                            width={480}
                            height={1297}
                            unoptimized
                          />
                        </div>
                      </PopIn>
                    </div>
                  </div>
                </div>
    </div>
  );
}
