import React from "react";
import { Composition } from "remotion";
import { QualityProbe } from "./QualityProbe";
import { SinkProof } from "./proof/SinkProof";
import { NumberProof, NUMBER_PROOF_FRAMES } from "./proof/NumberProof";
import { TouchscreenField, DURATION as TOUCHSCREEN_FIELD_DURATION } from "./shorts/touchscreen-field/TouchscreenField";
import { BlueScreenShort, DURATION as BLUE_SCREEN_DURATION } from "./shorts/blue-screen/BlueScreenShort";
import { ClosingAppsShort, DURATION as CLOSING_APPS_DURATION } from "./shorts/closing-apps/ClosingAppsShort";
import { IncognitoMode, DURATION as INCOGNITO_MODE_DURATION } from "./shorts/incognito-mode/IncognitoModeShort";
import { UsbcMarker, DURATION as USBC_MARKER_DURATION } from "./shorts/usbc-marker/UsbcMarkerShort";
import { GpsRelativity, DURATION as GPS_RELATIVITY_DURATION } from "./shorts/gps-relativity/GpsRelativityShort";
import { SsdTrim, DURATION as SSD_TRIM_DURATION } from "./shorts/ssd-trim/SsdTrimShort";
import { AirplaneMode, DURATION as AIRPLANE_MODE_DURATION } from "./shorts/airplane-mode/AirplaneModeShort";
import { DnsEpisode, DURATION as DNS_DURATION } from "./episode/DnsEpisode";
import { HandshakeEpisode, DURATION as HANDSHAKE_DURATION } from "./episode02/HandshakeEpisode";
import { TlsEpisode, DURATION as TLS_DURATION } from "./episode03/TlsEpisode";
import { HttpEpisode, DURATION as HTTP_DURATION } from "./episode04/HttpEpisode";
import { RenderEpisode, DURATION as RENDER_DURATION } from "./episode05/RenderEpisode";
import { WifiAirtime, DURATION as WIFI_DURATION } from "./wifi/WifiAirtime";
import { WifiFilm, DURATION as WIFI_FILM_DURATION } from "./wifi/film/WifiFilm";
import { LittleBit, DURATION as LITTLEBIT_DURATION } from "./littlebit/LittleBit";
import { LittleBitFilm, DURATION as LITTLEBIT_FILM_DURATION } from "./littlebit/film/LittleBitFilm";
import { CagFilm, DURATION as CAG_FILM_DURATION } from "./cag/film/CagFilm";
import { CaptchaFilm, DURATION as CAPTCHA_FILM_DURATION } from "./captcha/film/CaptchaFilm";
import { FiveGBFilm, DURATION as FIVE_GB_DURATION } from "./5g/film/FiveGBFilm";
import { WiFiExtenderFilm, DURATION as WIFI_EXTENDER_DURATION } from "./wifi-extender/film/WiFiExtenderFilm";
import { MegapixelsFilm, DURATION as MEGAPIXELS_DURATION } from "./megapixels/film/MegapixelsFilm";
import { FaceIdFilm, DURATION as FACE_ID_DURATION } from "./faceid/film/FaceIdFilm";
import { BluetoothFilm, DURATION as BLUETOOTH_DURATION } from "./bluetooth/film/BluetoothFilm";
import { PhoneChargeFilm, DURATION as PHONECHARGE_DUR } from "./phonecharge/film/PhoneChargeFilm";
import { PhoneHeatFilm, DURATION as PHONEHEAT_DUR } from "./phoneheat/film/PhoneHeatFilm";
import { LaptopFanFilm, DURATION as LAPTOPFAN_DUR } from "./laptopfan/film/LaptopFanFilm";
import { NightInternetFilm, DURATION as NIGHTINTERNET_DUR } from "./nightinternet/film/NightInternetFilm";
import { AiMathFilm, DURATION as AIMATH_DUR } from "./aimath/film/AiMathFilm";
import { BatteryPercentFilm, DURATION as BATTERY_PERCENT_DUR } from "./battery-percent/film/BatteryPercentFilm";
import { MicrowaveWifiFilm, DURATION as MICROWAVE_WIFI_DUR } from "./microwave-wifi/film/MicrowaveWifiFilm";
import { EarbudLagFilm, DURATION as EARBUD_LAG_DUR } from "./earbud-lag/film/EarbudLagFilm";
import { ScreenSunlightFilm, DURATION as SCREEN_SUNLIGHT_DUR } from "./screen-sunlight/film/ScreenSunlightFilm";
import { SsdFullFilm, DURATION as SSD_FULL_DUR } from "./ssd-full/film/SsdFullFilm";
import { QuantumTeleportationFilm, DURATION as QUANTUM_TELEPORTATION_DUR } from "./quantum-teleportation/film/QuantumTeleportationFilm";
import { FusionIgnitionFilm, DURATION as FUSION_IGNITION_DUR } from "./fusion-ignition/film/FusionIgnitionFilm";
import { HallucinationFilm, DURATION as HALLUCINATION_DUR } from "./hallucination/film/HallucinationFilm";
import { QrFilm, DURATION as QR_DURATION } from "./qr/film/QrFilm";

import { OvernightFilm, DURATION as OVERNIGHTFILM_DURATION } from "./overnight/film/OvernightFilm";
import { LaptopBatteryFilm, DURATION as LAPTOPBATTERYFILM_DURATION } from "./laptopbattery/film/LaptopBatteryFilm";
import { GpuFilm, DURATION as GPUFILM_DURATION } from "./gpu/film/GpuFilm";
import { QwertyFilm, DURATION as QWERTYFILM_DURATION } from "./qwerty/film/QwertyFilm";
import { ChatgptFilm, DURATION as CHATGPTFILM_DURATION } from "./chatgpt/film/ChatgptFilm";
import { CtrlAltDelFilm, DURATION as CTRLALTDELFILM_DURATION } from "./cad/film/CtrlAltDelFilm";
import { TouchscreenFilm, DURATION as TOUCHSCREENFILM_DURATION } from "./touchscreen/film/TouchscreenFilm";
import { ProgressBarFilm, DURATION as PROGRESSBARFILM_DURATION } from "./progressbar/film/ProgressBarFilm";
import { PowerBankFilm, DURATION as POWERBANKFILM_DURATION } from "./powerbank/film/PowerBankFilm";
import { FingerprintFilm, DURATION as FINGERPRINTFILM_DURATION } from "./fingerprint/film/FingerprintFilm";
import { UnpluggedFilm, DURATION as UNPLUGGEDFILM_DURATION } from "./unplugged/film/UnpluggedFilm";
/* BEGIN GENERATED SHORT IMPORTS */
import {
  TrainingMemoryShort,
  DURATION as T_R_A_I_N_I_N_G___M_E_M_O_R_Y___S_H_O_R_T_DURATION,
} from "./shorts/training-memory/TrainingMemoryShort";
import {
  Fp4FormatShort,
  DURATION as F_P_4___F_O_R_M_A_T___S_H_O_R_T_DURATION,
} from "./shorts/fp4-format/Fp4FormatShort";
import {
  DiffusionLlmShort,
  DURATION as D_I_F_F_U_S_I_O_N___L_L_M___S_H_O_R_T_DURATION,
} from "./shorts/diffusion-llm/DiffusionLlmShort";
import {
  KvCacheShort,
  DURATION as K_V___C_A_C_H_E___S_H_O_R_T_DURATION,
} from "./shorts/kv-cache/KvCacheShort";
import {
  ActivationCheckpointingShort,
  DURATION as A_C_T_I_V_A_T_I_O_N___C_H_E_C_K_P_O_I_N_T_I_N_G___S_H_O_R_T_DURATION,
} from "./shorts/activation-checkpointing/ActivationCheckpointingShort";
import {
  GqaShort,
  DURATION as G_Q_A___S_H_O_R_T_DURATION,
} from "./shorts/gqa/GqaShort";
import {
  MoeActiveShort,
  DURATION as M_O_E___A_C_T_I_V_E___S_H_O_R_T_DURATION,
} from "./shorts/moe-active/MoeActiveShort";
import {
  FlashAttentionShort,
  DURATION as F_L_A_S_H___A_T_T_E_N_T_I_O_N___S_H_O_R_T_DURATION,
} from "./shorts/flash-attention/FlashAttentionShort";
import {
  TokenizerTaxShort,
  DURATION as T_O_K_E_N_I_Z_E_R___T_A_X___S_H_O_R_T_DURATION,
} from "./shorts/tokenizer-tax/TokenizerTaxShort";
import {
  SpeculativeAcceptanceShort,
  DURATION as S_P_E_C_U_L_A_T_I_V_E___A_C_C_E_P_T_A_N_C_E___S_H_O_R_T_DURATION,
} from "./shorts/speculative-acceptance/SpeculativeAcceptanceShort";
import {
  Bf16Short,
  DURATION as B_F_1_6___S_H_O_R_T_DURATION,
} from "./shorts/bf16/Bf16Short";
import {
  AttentionSinkShort,
  DURATION as A_T_T_E_N_T_I_O_N___S_I_N_K___S_H_O_R_T_DURATION,
} from "./shorts/attention-sink/AttentionSinkShort";
import {
  QuantAwareTrainingShort,
  DURATION as Q_U_A_N_T___A_W_A_R_E___T_R_A_I_N_I_N_G___S_H_O_R_T_DURATION,
} from "./shorts/quant-aware-training/QuantAwareTrainingShort";
import {
  MoeRouterShort,
  DURATION as M_O_E___R_O_U_T_E_R___S_H_O_R_T_DURATION,
} from "./shorts/moe-router/MoeRouterShort";/* END GENERATED SHORT IMPORTS */
import {
  QuantumTeleportationShort,
  DURATION as QUANTUM_TELEPORTATION_SHORT_DURATION,
} from "./shorts/quantum-teleportation/QuantumTeleportationShort";
import {
  FusionIgnitionShort,
  DURATION as FUSION_IGNITION_SHORT_DURATION,
} from "./shorts/fusion-ignition/FusionIgnitionShort";
import { BitNetFilm, DURATION as BITNET_FILM_DURATION } from "./bitnet/film/BitNetFilm";
import { BitNetShort, DURATION as BITNET_SHORT_DURATION } from "./shorts/bitnet/BitNetShort";
import { BitNetThumb } from "./bitnet/thumb/BitNetThumb";

/* Hand-authored experiment: the "hidden story" narrative contract.
 * Outside the generated block so make_shorts_week.py never touches it. */
import { DiamondRitual, DURATION as DIAMOND_RITUAL_DURATION } from "./shorts/diamond-ritual/DiamondRitual";

/* bundled fonts — no network at render time, byte-identical every build */
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/800.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="QualityProbe"
        component={QualityProbe}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Phase 0 proof: the `0` scene from attention-sink, rebuilt in the
          kit/world vocabulary. Ten seconds, no narration, no music. Not a
          video — a lookdev target. */}
      <Composition
        id="SinkProof"
        component={SinkProof}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Second proof: the tokenizer claim, built for causal motion. Eight
          seconds, no narration. If this still reads as a slide, the kit is
          wrong, not the subject. */}
      <Composition
        id="NumberProof"
        component={NumberProof}
        durationInFrames={NUMBER_PROOF_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* First film of the confirmed everyday-technology identity. Persistent
          3D electrode grid, seven camera positions, measured narration. */}
      <Composition
        id="TouchscreenField"
        component={TouchscreenField}
        durationInFrames={TOUCHSCREEN_FIELD_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Blue Screen of Death: John Vert MIPS firmware & SlickEdit origin */}
      <Composition
        id="BlueScreen"
        component={BlueScreenShort}
        durationInFrames={BLUE_SCREEN_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Closing Apps: Character-driven Suited Wolf & Naive Duck explainer */}
      <Composition
        id="ClosingApps"
        component={ClosingAppsShort}
        durationInFrames={CLOSING_APPS_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FindingTheAddress"
        component={DnsEpisode}
        durationInFrames={DNS_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TheHandshake"
        component={HandshakeEpisode}
        durationInFrames={HANDSHAKE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ProvingItsSafe"
        component={TlsEpisode}
        durationInFrames={TLS_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="HttpEpisode"
        component={HttpEpisode}
        durationInFrames={HTTP_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RenderEpisode"
        component={RenderEpisode}
        durationInFrames={RENDER_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WifiAirtime"
        component={WifiAirtime}
        durationInFrames={WIFI_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WifiFilm"
        component={WifiFilm}
        durationInFrames={WIFI_FILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LittleBit"
        component={LittleBit}
        durationInFrames={LITTLEBIT_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LittleBitFilm"
        component={LittleBitFilm}
        durationInFrames={LITTLEBIT_FILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CagFilm"
        component={CagFilm}
        durationInFrames={CAG_FILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CaptchaFilm"
        component={CaptchaFilm}
        durationInFrames={CAPTCHA_FILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="FiveGBFilm"
        component={FiveGBFilm}
        durationInFrames={FIVE_GB_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="WiFiExtenderFilm"
        component={WiFiExtenderFilm}
        durationInFrames={WIFI_EXTENDER_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MegapixelsFilm"
        component={MegapixelsFilm}
        durationInFrames={MEGAPIXELS_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="FaceIdFilm"
        component={FaceIdFilm}
        durationInFrames={FACE_ID_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BluetoothFilm"
        component={BluetoothFilm}
        durationInFrames={BLUETOOTH_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PhoneChargeFilm"
        component={PhoneChargeFilm}
        durationInFrames={PHONECHARGE_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PhoneHeatFilm"
        component={PhoneHeatFilm}
        durationInFrames={PHONEHEAT_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LaptopFanFilm"
        component={LaptopFanFilm}
        durationInFrames={LAPTOPFAN_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NightInternetFilm"
        component={NightInternetFilm}
        durationInFrames={NIGHTINTERNET_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="AiMathFilm"
        component={AiMathFilm}
        durationInFrames={AIMATH_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BatteryPercentFilm"
        component={BatteryPercentFilm}
        durationInFrames={BATTERY_PERCENT_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MicrowaveWifiFilm"
        component={MicrowaveWifiFilm}
        durationInFrames={MICROWAVE_WIFI_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="EarbudLagFilm"
        component={EarbudLagFilm}
        durationInFrames={EARBUD_LAG_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ScreenSunlightFilm"
        component={ScreenSunlightFilm}
        durationInFrames={SCREEN_SUNLIGHT_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="SsdFullFilm"
        component={SsdFullFilm}
        durationInFrames={SSD_FULL_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="QuantumTeleportationFilm"
        component={QuantumTeleportationFilm}
        durationInFrames={QUANTUM_TELEPORTATION_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="FusionIgnitionFilm"
        component={FusionIgnitionFilm}
        durationInFrames={FUSION_IGNITION_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="BitNetFilm"
        component={BitNetFilm}
        durationInFrames={BITNET_FILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="HallucinationFilm"
        component={HallucinationFilm}
        durationInFrames={HALLUCINATION_DUR}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="QrFilm"
        component={QrFilm}
        durationInFrames={QR_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="OvernightFilm"
        component={OvernightFilm}
        durationInFrames={OVERNIGHTFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LaptopBatteryFilm"
        component={LaptopBatteryFilm}
        durationInFrames={LAPTOPBATTERYFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GpuFilm"
        component={GpuFilm}
        durationInFrames={GPUFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="QwertyFilm"
        component={QwertyFilm}
        durationInFrames={QWERTYFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ChatgptFilm"
        component={ChatgptFilm}
        durationInFrames={CHATGPTFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CtrlAltDelFilm"
        component={CtrlAltDelFilm}
        durationInFrames={CTRLALTDELFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="TouchscreenFilm"
        component={TouchscreenFilm}
        durationInFrames={TOUCHSCREENFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ProgressBarFilm"
        component={ProgressBarFilm}
        durationInFrames={PROGRESSBARFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PowerBankFilm"
        component={PowerBankFilm}
        durationInFrames={POWERBANKFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="FingerprintFilm"
        component={FingerprintFilm}
        durationInFrames={FINGERPRINTFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="UnpluggedFilm"
        component={UnpluggedFilm}
        durationInFrames={UNPLUGGEDFILM_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      {/* BEGIN GENERATED SHORT COMPOSITIONS */}
      <Composition
        id="TrainingMemoryShort"
        component={TrainingMemoryShort}
        durationInFrames={T_R_A_I_N_I_N_G___M_E_M_O_R_Y___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Fp4FormatShort"
        component={Fp4FormatShort}
        durationInFrames={F_P_4___F_O_R_M_A_T___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DiffusionLlmShort"
        component={DiffusionLlmShort}
        durationInFrames={D_I_F_F_U_S_I_O_N___L_L_M___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KvCacheShort"
        component={KvCacheShort}
        durationInFrames={K_V___C_A_C_H_E___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ActivationCheckpointingShort"
        component={ActivationCheckpointingShort}
        durationInFrames={A_C_T_I_V_A_T_I_O_N___C_H_E_C_K_P_O_I_N_T_I_N_G___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="GqaShort"
        component={GqaShort}
        durationInFrames={G_Q_A___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MoeActiveShort"
        component={MoeActiveShort}
        durationInFrames={M_O_E___A_C_T_I_V_E___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FlashAttentionShort"
        component={FlashAttentionShort}
        durationInFrames={F_L_A_S_H___A_T_T_E_N_T_I_O_N___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TokenizerTaxShort"
        component={TokenizerTaxShort}
        durationInFrames={T_O_K_E_N_I_Z_E_R___T_A_X___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SpeculativeAcceptanceShort"
        component={SpeculativeAcceptanceShort}
        durationInFrames={S_P_E_C_U_L_A_T_I_V_E___A_C_C_E_P_T_A_N_C_E___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Bf16Short"
        component={Bf16Short}
        durationInFrames={B_F_1_6___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AttentionSinkShort"
        component={AttentionSinkShort}
        durationInFrames={A_T_T_E_N_T_I_O_N___S_I_N_K___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="QuantAwareTrainingShort"
        component={QuantAwareTrainingShort}
        durationInFrames={Q_U_A_N_T___A_W_A_R_E___T_R_A_I_N_I_N_G___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MoeRouterShort"
        component={MoeRouterShort}
        durationInFrames={M_O_E___R_O_U_T_E_R___S_H_O_R_T_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />{/* END GENERATED SHORT COMPOSITIONS */}
      <Composition
        id="QuantumTeleportationShort"
        component={QuantumTeleportationShort}
        durationInFrames={QUANTUM_TELEPORTATION_SHORT_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FusionIgnitionShort"
        component={FusionIgnitionShort}
        durationInFrames={FUSION_IGNITION_SHORT_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BitNetShort"
        component={BitNetShort}
        durationInFrames={BITNET_SHORT_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Static 1280x720 custom thumbnail for the BitNet film. Not an episode:
          rendered as a single still via lookdev.yml, never in render.yml. */}
      <Composition
        id="BitNetThumb"
        component={BitNetThumb}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
      />

      {/* Hidden-story experiment — 48.7s, measured narration, reversal title. */}
      <Composition
        id="DiamondRitual"
        component={DiamondRitual}
        durationInFrames={DIAMOND_RITUAL_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* 5 Technical Shorts */}
      <Composition
        id="IncognitoMode"
        component={IncognitoMode}
        durationInFrames={INCOGNITO_MODE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="UsbcMarker"
        component={UsbcMarker}
        durationInFrames={USBC_MARKER_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="GpsRelativity"
        component={GpsRelativity}
        durationInFrames={GPS_RELATIVITY_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SsdTrim"
        component={SsdTrim}
        durationInFrames={SSD_TRIM_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AirplaneMode"
        component={AirplaneMode}
        durationInFrames={AIRPLANE_MODE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
