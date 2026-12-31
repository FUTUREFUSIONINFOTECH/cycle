// Static ES imports ensure Vite bundles every asset cleanly for both
// AI Studio deployments and GitHub Pages subpath hosting.
import heroRoadImg from '../assets/images/hero_cyclehub_road_1798698394710.jpg';
import mountainTrailImg from '../assets/images/bike_mountain_trail_1798698395290.jpg';
import cityCommuterImg from '../assets/images/bike_city_commuter_1798698395255.jpg';
import kidsCycleImg from '../assets/images/bike_kids_cycle_1798698395845.jpg';
import accessoriesKitImg from '../assets/images/bike_accessories_kit_1798698395545.jpg';
import serviceWorkshopImg from '../assets/images/bike_service_workshop_1798698396740.jpg';

// Baby, Toddler, Kids & Teen
import babyCradleTricycleImg from '../assets/images/baby_cradle_tricycle_1798700388122.jpg';
import babyRockingWalkerImg from '../assets/images/baby_rocking_walker_1798700386456.jpg';
import toddlerBalanceBikeImg from '../assets/images/toddler_balance_bike_1798700385892.jpg';
import kidsBmx14tImg from '../assets/images/kids_bmx_14t_1798700388767.jpg';
import juniorMtb20tImg from '../assets/images/junior_mtb_20t_1798700388678.jpg';
import teenRoadster24tImg from '../assets/images/teen_roadster_24t_1798700389458.jpg';
import teenGearedMtbImg from '../assets/images/teen_geared_mtb_1798700388387.jpg';

// Mountain, Road, City & Hybrid
import trekMarlinMtbImg from '../assets/images/trek_marlin_mtb_1798700404216.jpg';
import fatTyreMtbImg from '../assets/images/fat_tyre_mtb_1798700403981.jpg';
import usedGiantMtbImg from '../assets/images/used_giant_mtb_1798700404968.jpg';
import cannondaleRacingRoadImg from '../assets/images/cannondale_racing_road_1798700404785.jpg';
import montraAlloyRoadImg from '../assets/images/montra_alloy_road_1798700406658.jpg';
import trekFxHybridImg from '../assets/images/trek_fx_hybrid_1798700406869.jpg';
import ladiesStepThroughImg from '../assets/images/ladies_step_through_1798700407912.jpg';
import foldingCityBikeImg from '../assets/images/folding_city_bike_1798700407449.jpg';

// Accessories
import cyclingHelmetImg from '../assets/images/cycling_helmet_1798700440101.jpg';
import alloyWaterBottleImg from '../assets/images/alloy_water_bottle_1798700439823.jpg';
import steelULockImg from '../assets/images/steel_u_lock_1798700440317.jpg';
import brassBikeBellImg from '../assets/images/brass_bike_bell_1798700441394.jpg';
import braidedHandleGripsImg from '../assets/images/braided_handle_grips_1798700442149.jpg';
import ledSafetyLightsImg from '../assets/images/led_safety_lights_1798700442346.jpg';
import wovenFrontBasketImg from '../assets/images/woven_front_basket_1798700441217.jpg';
import floorTrackPumpImg from '../assets/images/floor_track_pump_1798700442855.jpg';
import gelSaddleCoverImg from '../assets/images/gel_saddle_cover_1798700458178.jpg';
import mudguardFenderSetImg from '../assets/images/mudguard_fender_set_1798700460079.jpg';
import rearCarrierRackImg from '../assets/images/rear_carrier_rack_1798700458627.jpg';
import handlebarPhoneMountImg from '../assets/images/handlebar_phone_mount_1798700460266.jpg';
import handlebarMirrorImg from '../assets/images/handlebar_mirror_1798700460503.jpg';
import sideKickstandImg from '../assets/images/side_kickstand_1798700461275.jpg';
import cyclingGlovesImg from '../assets/images/cycling_gloves_1798700458454.jpg';
import comboCableLockImg from '../assets/images/combo_cable_lock_1798700459393.jpg';
import saddleToolBagImg from '../assets/images/saddle_tool_bag_1798700461460.jpg';

// Spare Parts
import knobbyMtbTyreImg from '../assets/images/knobby_mtb_tyre_1798700478440.jpg';
import roadSlickTyreTubeImg from '../assets/images/road_slick_tyre_tube_1798700479795.jpg';
import nickelBikeChainImg from '../assets/images/nickel_bike_chain_1798700480084.jpg';
import cncFlatPedalsImg from '../assets/images/cnc_flat_pedals_1798700479816.jpg';
import spokeBearingKitImg from '../assets/images/spoke_bearing_kit_1798700480141.jpg';

export const STUDIO_IMAGES = {
  heroRoad: heroRoadImg,
  mountainTrail: mountainTrailImg,
  cityCommuter: cityCommuterImg,
  kidsCycle: kidsCycleImg,
  accessoriesKit: accessoriesKitImg,
  serviceWorkshop: serviceWorkshopImg,
  babyCradleTricycle: babyCradleTricycleImg,
} as const;

export const PRODUCT_IMAGES = {
  'prod-bt-1': babyCradleTricycleImg,
  'prod-bt-2': babyRockingWalkerImg,
  'prod-bt-3': toddlerBalanceBikeImg,
  'prod-kd-1': kidsCycleImg,
  'prod-kd-2': kidsBmx14tImg,
  'prod-kd-3': juniorMtb20tImg,
  'prod-tn-1': teenRoadster24tImg,
  'prod-tn-2': teenGearedMtbImg,
  'prod-mt-1': mountainTrailImg,
  'prod-mt-2': trekMarlinMtbImg,
  'prod-mt-3': fatTyreMtbImg,
  'prod-mt-4': usedGiantMtbImg,
  'prod-rd-1': heroRoadImg,
  'prod-rd-2': cannondaleRacingRoadImg,
  'prod-rd-3': montraAlloyRoadImg,
  'prod-ct-1': cityCommuterImg,
  'prod-ct-2': trekFxHybridImg,
  'prod-ct-3': ladiesStepThroughImg,
  'prod-ct-4': foldingCityBikeImg,
  'prod-ac-1': cyclingHelmetImg,
  'prod-ac-2': alloyWaterBottleImg,
  'prod-ac-3': steelULockImg,
  'prod-ac-4': brassBikeBellImg,
  'prod-ac-5': braidedHandleGripsImg,
  'prod-ac-6': ledSafetyLightsImg,
  'prod-ac-7': wovenFrontBasketImg,
  'prod-ac-8': floorTrackPumpImg,
  'prod-ac-9': gelSaddleCoverImg,
  'prod-ac-10': mudguardFenderSetImg,
  'prod-ac-11': rearCarrierRackImg,
  'prod-ac-12': accessoriesKitImg,
  'prod-ac-13': handlebarPhoneMountImg,
  'prod-ac-14': handlebarMirrorImg,
  'prod-ac-15': sideKickstandImg,
  'prod-ac-16': cyclingGlovesImg,
  'prod-ac-17': comboCableLockImg,
  'prod-ac-18': saddleToolBagImg,
  'prod-sp-1': serviceWorkshopImg,
  'prod-sp-2': knobbyMtbTyreImg,
  'prod-sp-3': roadSlickTyreTubeImg,
  'prod-sp-4': nickelBikeChainImg,
  'prod-sp-5': cncFlatPedalsImg,
  'prod-sp-6': spokeBearingKitImg,
} as const;

export const GALLERY_PRESETS: { id: string; label: string; src: string }[] = [
  { id: 'road', label: 'Carbon Road Bike', src: heroRoadImg },
  { id: 'racing', label: 'Racing Road Bike', src: cannondaleRacingRoadImg },
  { id: 'mtb', label: 'Trail Mountain Bike', src: mountainTrailImg },
  { id: 'fat-mtb', label: 'Fat Tyre MTB', src: fatTyreMtbImg },
  { id: 'city', label: 'City Commuter', src: cityCommuterImg },
  { id: 'folding', label: 'Folding City Bike', src: foldingCityBikeImg },
  { id: 'ladies', label: 'Step-Through Ladies', src: ladiesStepThroughImg },
  { id: 'baby', label: 'Baby Cradle Tricycle', src: babyCradleTricycleImg },
  { id: 'kids', label: 'Kids Classic Cycle', src: kidsCycleImg },
  { id: 'helmet', label: 'Cycling Helmet', src: cyclingHelmetImg },
  { id: 'acc', label: 'Accessories Flat-Lay', src: accessoriesKitImg },
  { id: 'workshop', label: 'Service Workshop', src: serviceWorkshopImg },
];
