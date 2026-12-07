import React from "react";

const Leaderboard = () => {
  return (
    <section className=" bg-[#0B0B0B]">
      <div className="max-w-287.75 mx-auto mt-45.25 mb-24.5 font-monument flex ">
        <h1 className="font-allo font-semibold text-[2rem] text-white leading-10 tracking-[-0.064px] mt-42.75">
          Leaderboards and Privacy
        </h1>

        <div className="flex gap-5">
          <div className="mt-42.75">
            <div className="bg-white/4 rounded-[30px] w-65.75 h-80.75" />
            <p className="bg-[#111111] mt-5 p-6 rounded-[30px] text-[#EDEDED] text-sm leading-5.25 tracking-[-0.064px] w-65.75">
              Wagers and battles are recorded and every week a new winner earns
              unique prizes.
            </p>
          </div>
          <div>
            <div className="bg-white/4 rounded-[30px] w-65.75 h-80.75" />
            <p className="bg-[#111111] mt-5 p-6 rounded-[30px] text-[#EDEDED] text-sm leading-5.25 tracking-[-0.064px] w-65.75">
              Wagers and battles are recorded and every week a new winner earns
              unique prizes.
            </p>
          </div>
          <div className="flex flex-col gap-5">
            <div className="bg-white/4 rounded-[30px] w-65.75 h-53.75" />
            <div className="bg-white/4 rounded-[30px] w-65.75 h-53.75" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Leaderboard;
