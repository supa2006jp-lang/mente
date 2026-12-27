import{a as B}from"./lazy-chunk-ZM2UFGXX.js";import{e54_10 as H,e54_11 as R,e54_17 as U}from"./lazy-common-EIHFTGUQ.js";import{e30_9 as q,e30_10 as K,e30_11 as E}from"./lazy-common-EIHFTGUQ.js";import{e18_27 as Z}from"./lazy-common-EIHFTGUQ.js";import{e7_11 as D,e7_12 as L}from"./lazy-common-EIHFTGUQ.js";var x={project:{accel_to_decel_enable:"0",accel_to_decel_factor:"50%",apply_scarf_seam_on_circles:"1",apply_top_surface_compensation:"0",auto_disable_filter_on_overheat:"0",auxiliary_fan:"0",avoid_crossing_wall_includes_support:"0",bed_custom_model:"",bed_custom_texture:"",bed_exclude_area:[],bed_temperature_formula:"by_first_filament",before_layer_change_gcode:"",best_object_pos:"0.7,0.5",bottom_color_penetration_layers:"4",bottom_shell_layers:"4",bottom_shell_thickness:"0",bottom_surface_pattern:"monotonic",bridge_angle:"0",bridge_flow:"1",bridge_no_support:"0",bridge_speed:["50"],brim_object_gap:"0.1",brim_type:"auto_brim",brim_width:"5",change_filament_gcode:`;===== A1mini 20251031 =====
G392 S0
M1007 S0
M620 S[next_extruder]A
M204 S9000
G1 Z{max_layer_z + 3.0} F1200

M400
M106 P1 S0
M106 P2 S0
{if old_filament_temp > 142 && next_extruder < 255}
M104 S[old_filament_temp]
{endif}

G1 X180 F18000

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E-{retraction_distances_when_cut[previous_extruder]} F1200
{else}
M620.11 S0
{endif}
M400

M620.1 E F{flush_volumetric_speeds[previous_extruder]/2.4053*60} T{flush_temperatures[previous_extruder]}
M620.10 A0 F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
T[next_extruder]
M620.1 E F{flush_volumetric_speeds[next_extruder]/2.4053*60} T{flush_temperatures[next_extruder]}
M620.10 A1 F{flush_volumetric_speeds[next_extruder]/2.4053*60} L[flush_length] H[nozzle_diameter] T{flush_temperatures[next_extruder]}

G1 Y90 F9000

{if next_extruder < 255}

{if long_retractions_when_cut[previous_extruder]}
M620.11 S1 I[previous_extruder] E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M628 S1
G92 E0
G1 E{retraction_distances_when_cut[previous_extruder]} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
M400
M629 S1
{else}
M620.11 S0
{endif}

M400
G92 E0
M628 S0

{if flush_length_1 > 1}
; FLUSH_START
; always use highest temperature to flush
M400
M1002 set_filament_type:UNKNOWN
M109 S[flush_temperatures[next_extruder]]
M106 P1 S60
{if flush_length_1 > 23.7}
G1 E23.7 F{flush_volumetric_speeds[previous_extruder]/2.4053*60} ; do not need pulsatile flushing for start part
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{(flush_length_1 - 23.7) * 0.02} F50
G1 E{(flush_length_1 - 23.7) * 0.23} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
{else}
G1 E{flush_length_1} F{flush_volumetric_speeds[previous_extruder]/2.4053*60}
{endif}
; FLUSH_END
G1 E-[old_retract_length_toolchange] F1800
G1 E[old_retract_length_toolchange] F300
M400
M1002 set_filament_type:{filament_type[next_extruder]}
{endif}

{if flush_length_1 > 45 && flush_length_2 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_2 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
G1 E{flush_length_2 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_2 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_2 > 45 && flush_length_3 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_3 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
G1 E{flush_length_3 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_3 * 0.02} F50
; FLUSH_END
G1 E-[new_retract_length_toolchange] F1800
G1 E[new_retract_length_toolchange] F300
{endif}

{if flush_length_3 > 45 && flush_length_4 > 1}
; WIPE
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
M106 P1 S0
{endif}

{if flush_length_4 > 1}
M106 P1 S60
; FLUSH_START
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
G1 E{flush_length_4 * 0.18} F{flush_volumetric_speeds[next_extruder]/2.4053*60}
G1 E{flush_length_4 * 0.02} F50
; FLUSH_END
{endif}

M629

M400
M106 P1 S60
M109 S[new_filament_temp]
G1 E5 F{flush_volumetric_speeds[next_extruder]/2.4053*60} ;Compensate for filament spillage during waiting temperature
M400
G92 E0
G1 E-[new_retract_length_toolchange] F1800
M400
M106 P1 S178
M400 S3
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
G1 X-3.5 F18000
G1 X-13.5 F3000
M400
G1 Z{max_layer_z + 3.0} F3000
M106 P1 S0
{if layer_z <= (initial_layer_print_height + 0.001)}
M204 S[initial_layer_acceleration]
{else}
M204 S[default_acceleration]
{endif}
{else}
G1 X[x_after_toolchange] Y[y_after_toolchange] Z[z_after_toolchange] F12000
{endif}

M622.1 S0
M9833 F{outer_wall_volumetric_speed/2.4} A0.3 ; cali dynamic extrusion compensation
M1002 judge_flag filament_need_cali_flag
M622 J1
  G92 E0
  G1 E-[new_retract_length_toolchange] F1800
  M400
  
  M106 P1 S178
  M400 S7
  G1 X0 F18000
  G1 X-13.5 F3000
  G1 X0 F18000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  G1 X-13.5 F3000
  G1 X0 F12000 ;wipe and shake
  M400
  M106 P1 S0 
M623

M621 S[next_extruder]A
G392 S0

M1007 S1
`,circle_compensation_manual_offset:"0",compatible_printers_condition:"",cooling_filter_enabled:"0",curr_bed_type:"Cool Plate",default_acceleration:["6000"],default_filament_colour:[""],default_filament_profile:["Bambu PLA Basic @BBL A1M"],default_jerk:"0",default_nozzle_volume_type:["Standard"],default_print_profile:"0.20mm Standard @BBL A1M",deretraction_speed:["30"],detect_floating_vertical_shell:"1",detect_narrow_internal_solid_infill:"1",detect_overhang_wall:"1",detect_thin_wall:"0",different_settings_to_system:["","",""],draft_shield:"disabled",elefant_foot_compensation:"0",embedding_wall_into_infill:"0",enable_arc_fitting:"1",enable_circle_compensation:"0",enable_height_slowdown:["0"],enable_long_retraction_when_cut:"2",enable_overhang_bridge_fan:["1"],enable_overhang_speed:["1"],enable_pre_heating:"0",enable_pressure_advance:["0"],enable_prime_tower:"1",enable_support:"0",enable_wrapping_detection:"0",enforce_support_layers:"0",ensure_vertical_shell_thickness:"enabled",exclude_object:"1",extruder_ams_count:[],extruder_clearance_dist_to_rod:"56.5",extruder_clearance_height_to_lid:"180",extruder_clearance_height_to_rod:"25",extruder_clearance_max_radius:"73",extruder_colour:["#018001"],extruder_max_nozzle_count:["1"],extruder_nozzle_stats:[],extruder_offset:["0x0"],extruder_printable_area:[],extruder_printable_height:[],extruder_type:["Direct Drive"],extruder_variant_list:["Direct Drive Standard"],fan_direction:"undefine",filament_change_length_nc:["10"],filament_colour:["#00AE42"],filament_map:["1"],filament_map_2:["1"],filament_map_mode:"Auto For Flush",filament_notes:"",filament_nozzle_map:["1"],filament_volume_map:["0"],filename_format:"{input_filename_base}_{filament_type[0]}_{print_time}.gcode",fill_multiline:"1",filter_out_gap_fill:"0",first_layer_print_sequence:["0"],first_x_layer_fan_speed:["0"],flush_into_infill:"0",flush_into_objects:"0",flush_into_support:"1",flush_multiplier:["1"],flush_volumes_matrix:["0","280","280","280","280","0","280","280","280","280","0","280","280","280","280","0"],flush_volumes_vector:["140","140","140","140","140","140","140","140"],from:"project",fuzzy_skin:"none",fuzzy_skin_point_distance:"0.8",fuzzy_skin_thickness:"0.3",gap_infill_speed:["300"],gcode_add_line_number:"0",gcode_flavor:"marlin",grab_length:["17.4"],group_algo_with_time:"0",has_scarf_joint_seam:"0",head_wrap_detect_zone:["156x152","180x152","180x180","156x180"],hotend_cooling_rate:["2"],hotend_heating_rate:["2"],independent_support_layer_height:"1",infill_combination:"0",infill_direction:"45",infill_instead_top_bottom_surfaces:"0",infill_jerk:"9",infill_lock_depth:"1",infill_rotate_step:"0",infill_shift_step:"0.4",infill_wall_overlap:"15%",inherits_group:["","",""],initial_layer_acceleration:["500"],initial_layer_flow_ratio:"1",initial_layer_infill_speed:["105"],initial_layer_jerk:"9",initial_layer_line_width:"0.5",initial_layer_print_height:"0.2",initial_layer_speed:["50"],initial_layer_travel_acceleration:["6000"],inner_wall_acceleration:["0"],inner_wall_jerk:"9",inner_wall_line_width:"0.45",inner_wall_speed:["300"],interface_shells:"0",interlocking_beam:"0",interlocking_beam_layer_count:"2",interlocking_beam_width:"0.8",interlocking_boundary_avoidance:"2",interlocking_depth:"2",interlocking_orientation:"22.5",internal_bridge_support_thickness:"0.8",internal_solid_infill_line_width:"0.42",internal_solid_infill_pattern:"zig-zag",internal_solid_infill_speed:["300"],ironing_direction:"45",ironing_flow:"10%",ironing_inset:"0.21",ironing_pattern:"zig-zag",ironing_spacing:"0.15",ironing_speed:"30",ironing_type:"no ironing",is_infill_first:"0",layer_change_gcode:`; layer num/total_layer_count: {layer_num+1}/[total_layer_count]
; update layer progress
M73 L{layer_num+1}
M991 S0 P{layer_num} ;notify layer change
`,layer_height:"0.16",line_width:"0.42",locked_skeleton_infill_pattern:"zigzag",locked_skin_infill_pattern:"crosszag",long_retractions_when_cut:["0"],machine_end_gcode:`;===== date: 20231229 =====================
;turn off nozzle clog detect
G392 S0

M400 ; wait for buffer to clear
G92 E0 ; zero the extruder
G1 E-0.8 F1800 ; retract
G1 Z{max_layer_z + 0.5} F900 ; lower z a little
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
{if !spiral_mode && print_sequence != "by object"}
M1002 judge_flag timelapse_record_flag
M622 J1
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M400 P100
M971 S11 C11 O0
M991 S0 P-1 ;end timelapse at safe pos
M623
{endif}

M140 S0 ; turn off bed
M106 S0 ; turn off fan
M106 P2 S0 ; turn off remote part cooling fan
M106 P3 S0 ; turn off chamber cooling fan

;G1 X27 F15000 ; wipe

; pull back filament to AMS
M620 S255
G1 X181 F12000
T255
G1 X0 F18000
G1 X-13.0 F3000
G1 X0 F18000 ; wipe
M621 S255

M104 S0 ; turn off hotend

M400 ; wait all motion done
M17 S
M17 Z0.4 ; lower z motor current to reduce impact if there is something in the bottom
{if (max_layer_z + 100.0) < 180}
    G1 Z{max_layer_z + 100.0} F600
    G1 Z{max_layer_z +98.0}
{else}
    G1 Z180 F600
    G1 Z180
{endif}
M400 P100
M17 R ; restore z current

G90
G1 X-13 Y180 F3600

G91
G1 Z-1 F600
G90
M83

M220 S100  ; Reset feedrate magnitude
M201.2 K1.0 ; Reset acc magnitude
M73.2   R1.0 ;Reset left time magnitude
M1002 set_gcode_claim_speed_level : 0

;=====printer finish  sound=========
M17
M400 S1
M1006 S1
M1006 A0 B20 L100 C37 D20 M100 E42 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C46 D10 M100 E46 F10 N100
M1006 A44 B20 L100 C39 D20 M100 E48 F20 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B10 L100 C39 D10 M100 E39 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C0 D10 M100 E48 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B20 L100 C41 D20 M100 E49 F20 N100
M1006 A0 B20 L100 C0 D20 M100 E0 F20 N100
M1006 A0 B20 L100 C37 D20 M100 E37 F20 N100
M1006 W
;=====printer finish  sound=========
M400 S1
M18 X Y Z
`,machine_hotend_change_time:"0",machine_load_filament_time:"28",machine_max_acceleration_e:["5000","5000"],machine_max_acceleration_extruding:["20000","20000"],machine_max_acceleration_retracting:["5000","5000"],machine_max_acceleration_travel:["6000","6000"],machine_max_acceleration_x:["6000","6000"],machine_max_acceleration_y:["6000","6000"],machine_max_acceleration_z:["1500","1500"],machine_max_jerk_e:["3","3"],machine_max_jerk_x:["9","9"],machine_max_jerk_y:["9","9"],machine_max_jerk_z:["5","5"],machine_max_speed_e:["30","30"],machine_max_speed_x:["500","200"],machine_max_speed_y:["500","200"],machine_max_speed_z:["30","30"],machine_min_extruding_rate:["0","0"],machine_min_travel_rate:["0","0"],machine_pause_gcode:"M400 U1",machine_prepare_compensation_time:"260",machine_start_gcode:`;===== machine: A1 mini =========================
;===== date: 20250822 ==================

;===== start to heat heatbead&hotend==========
M1002 gcode_claim_action : 2
M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
M104 S170
M140 S[bed_temperature_initial_layer_single]
G392 S0 ;turn off clog detect
M9833.2
;=====start printer sound ===================
M17
M400 S1
M1006 S1
M1006 A0 B0 L100 C37 D10 M100 E37 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B10 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E43 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C41 D10 M100 E41 F10 N100
M1006 A0 B0 L100 C44 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C49 D10 M100 E49 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A44 B10 L100 C39 D10 M100 E48 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A0 B0 L100 C39 D10 M100 E44 F10 N100
M1006 A0 B0 L100 C0 D10 M100 E0 F10 N100
M1006 A43 B10 L100 C39 D10 M100 E46 F10 N100
M1006 W
M18
;=====avoid end stop =================
G91
G380 S2 Z30 F1200
G380 S3 Z-20 F1200
G1 Z5 F1200
G90

;===== reset machine status =================
M204 S6000

M630 S0 P0
G91
M17 Z0.3 ; lower the z-motor current

G90
M17 X0.7 Y0.9 Z0.5 ; reset motor current to default
M960 S5 P1 ; turn on logo lamp
G90
M83
M220 S100 ;Reset Feedrate
M221 S100 ;Reset Flowrate
M73.2   R1.0 ;Reset left time magnitude
;====== cog noise reduction=================
M982.2 S1 ; turn on cog noise reduction

;===== prepare print temperature and material ==========
M400
M18
M109 S100 H170
M104 S170
M400
M17
M400
G28 X

M211 X0 Y0 Z0 ;turn off soft endstop ; turn off soft endstop to prevent protential logic problem

M975 S1 ; turn on

G1 X0.0 F30000
G1 X-13.5 F3000

M620 M ;enable remap
M620 S[initial_no_support_extruder]A   ; switch material if AMS exist
    G392 S0 ;turn on clog detect
    M1002 gcode_claim_action : 4
    M400
    M1002 set_filament_type:UNKNOWN
    M109 S[nozzle_temperature_initial_layer]
    M104 S250
    M400
    T[initial_no_support_extruder]
    G1 X-13.5 F3000
    M400
    M620.1 E F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60} T{flush_temperatures[initial_no_support_extruder]}
    M109 S250 ;set nozzle to common flush temp
    M106 P1 S0
    G92 E0
    G1 E50 F200
    M400
    M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
    M104 S{flush_temperatures[initial_no_support_extruder]}
    G92 E0
    G1 E50 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M400
    M106 P1 S178
    G92 E0
    G1 E5 F{flush_volumetric_speeds[initial_no_support_extruder]/2.4053*60}
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-20} ; drop nozzle temp, make filament shink a bit
    M104 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G92 E0
    G1 E-0.5 F300

    G1 X0 F30000
    G1 X-13.5 F3000
    G1 X0 F30000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X0 F30000
    G1 X-13.5 F3000
    M109 S{nozzle_temperature_initial_layer[initial_no_support_extruder]-40}
    G392 S0 ;turn off clog detect
M621 S[initial_no_support_extruder]A

M400
M106 P1 S0
;===== prepare print temperature and material end =====


;===== mech mode fast check============================
M1002 gcode_claim_action : 3
G0 X25 Y175 F20000 ; find a soft place to home
;M104 S0
G28 Z P0 T300; home z with low precision,permit 300deg temperature
G29.2 S0 ; turn off ABL
M104 S170

; build plate detect
M1002 judge_flag build_plate_detect_flag
M622 S1
  G39.4
  M400
M623

G1 Z5 F3000
G1 X90 Y-1 F30000
M400 P200
M970.3 Q1 A7 K0 O2
M974 Q1 S2 P0

G1 X90 Y0 Z5 F30000
M400 P200
M970 Q0 A10 B50 C90 H15 K0 M20 O3
M974 Q0 S2 P0

M975 S1
G1 F30000
G1 X-1 Y10
G28 X ; re-home XY

;===== wipe nozzle ===============================
M1002 gcode_claim_action : 14
M975 S1

M104 S170 ; set temp down to heatbed acceptable
M106 S255 ; turn on fan (G28 has turn off fan)
M211 S; push soft endstop status
M211 X0 Y0 Z0 ;turn off Z axis endstop

M83
G1 E-1 F500
G90
M83

M109 S170
M104 S140
G0 X90 Y-4 F30000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X91 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X92 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X93 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X94 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X95 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X96 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X97 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X98 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200
G1 Z2 F1200
G1 X99 F10000
G380 S3 Z-5 F1200

G1 Z5 F30000
;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5 F3000
G0 X50 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G0 X85 Y185 F10000 ;move to exposed steel surface and stop the nozzle
G0 Z-1.01 F10000
G91

G2 I1 J0 X2 Y0 F2000.1
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5
G2 I1 J0 X2
G2 I-0.75 J0 X-1.5

G90
G1 Z5 F30000
G1 X25 Y175 F30000.1 ;Brush material
G1 Z0.2 F30000.1
G1 Y185
G91
G1 X-30 F30000
G1 Y-2
G1 X27
G1 Y1.5
G1 X-28
G1 Y-2
G1 X30
G1 Y1.5
G1 X-30
G90
M83

G1 Z5
G0 X55 Y175 F20000 ; find a soft place to home
G28 Z P0 T300; home z with low precision, permit 300deg temperature
G29.2 S0 ; turn off ABL

G1 Z10
G1 X85 Y185
G1 Z-1.01
G1 X95
G1 X90

M211 R; pop softend status

M106 S0 ; turn off fan , too noisy
;===== wipe nozzle end ================================


;===== wait heatbed  ====================
M1002 gcode_claim_action : 2
M104 S0
M190 S[bed_temperature_initial_layer_single];set bed temp
M109 S140

G1 Z5 F3000
G29.2 S1
G1 X10 Y10 F20000

;===== bed leveling ==================================
;M1002 set_flag g29_before_print_flag=1
M1002 judge_flag g29_before_print_flag
M622 J1
    M1002 gcode_claim_action : 1
    G29 A1 X{first_layer_print_min[0]} Y{first_layer_print_min[1]} I{first_layer_print_size[0]} J{first_layer_print_size[1]}
    M400
    M500 ; save cali data
M623
;===== bed leveling end ================================

;===== home after wipe mouth============================
M1002 judge_flag g29_before_print_flag
M622 J0

    M1002 gcode_claim_action : 13
    G28 T145

M623

;===== home after wipe mouth end =======================

M975 S1 ; turn on vibration supression
;===== nozzle load line ===============================
M975 S1
G90
M83
T1000

G1 X-13.5 Y0 Z10 F10000
G1 E1.2 F500
M400
M1002 set_filament_type:UNKNOWN
M109 S{nozzle_temperature[initial_extruder]}
M400

M412 S1 ;    ===turn on  filament runout detection===
M400 P10

G392 S0 ;turn on clog detect

M620.3 W1; === turn on filament tangle detection===
M400 S2

M1002 set_filament_type:{filament_type[initial_no_support_extruder]}
;M1002 set_flag extrude_cali_flag=1
M1002 judge_flag extrude_cali_flag
M622 J1
    M1002 gcode_claim_action : 8
    
    M400
    M900 K0.0 L1000.0 M1.0
    G90
    M83
    G0 X68 Y-4 F30000
    G0 Z0.3 F18000 ;Move to start position
    M400
    G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
    G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
    G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
    G0 Y0 Z0 F20000
    M400
    
    G1 X-13.5 Y0 Z10 F10000
    M400
    
    G1 E10 F{outer_wall_volumetric_speed/2.4*60}
    M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

    M1002 judge_last_extrude_cali_success
    M622 J0
        M983 F{outer_wall_volumetric_speed/2.4} A0.3 H[nozzle_diameter]; cali dynamic extrusion compensation
        M106 P1 S178
        M400 S7
        G1 X0 F18000
        G1 X-13.5 F3000
        G1 X0 F18000 ;wipe and shake
        G1 X-13.5 F3000
        G1 X0 F12000 ;wipe and shake
        M400
        M106 P1 S0
    M623
    
    G1 X-13.5 F3000
    M400
    M984 A0.1 E1 S1 F{outer_wall_volumetric_speed/2.4} H[nozzle_diameter]
    M106 P1 S178
    M400 S7
    G1 X0 F18000
    G1 X-13.5 F3000
    G1 X0 F18000 ;wipe and shake
    G1 X-13.5 F3000
    G1 X0 F12000 ;wipe and shake
    G1 X-13.5 F3000
    M400
    M106 P1 S0

M623 ; end of "draw extrinsic para cali paint"

;===== extrude cali test ===============================
M104 S{nozzle_temperature_initial_layer[initial_extruder]}
G90
M83
G0 X68 Y-2.5 F30000
G0 Z0.3 F18000 ;Move to start position
G0 X88 E10  F{outer_wall_volumetric_speed/(24/20)    * 60}
G0 X93 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X98 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X103 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X108 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)     * 60}
G0 X113 E.3742  F{outer_wall_volumetric_speed/(0.3*0.5)/4     * 60}
G0 X115 Z0 F20000
G0 Z5
M400

;========turn off light and wait extrude temperature =============
M1002 gcode_claim_action : 0

M400 ; wait all motion done before implement the emprical L parameters

;===== for Textured PEI Plate , lower the nozzle as the nozzle was touching topmost of the texture when homing ==
;curr_bed_type={curr_bed_type}
{if curr_bed_type=="Textured PEI Plate"}
G29.1 Z{-0.02} ; for Textured PEI Plate
{endif}

M960 S1 P0 ; turn off laser
M960 S2 P0 ; turn off laser
M106 S0 ; turn off fan
M106 P2 S0 ; turn off big fan
M106 P3 S0 ; turn off chamber fan

M975 S1 ; turn on mech mode supression
G90
M83
T1000

M211 X0 Y0 Z0 ;turn off soft endstop
M1007 S1



`,machine_switch_extruder_time:"0",machine_unload_filament_time:"34",master_extruder_id:"1",max_bridge_length:"0",max_layer_height:["0.28"],max_travel_detour_distance:"0",min_bead_width:"85%",min_feature_size:"25%",min_layer_height:["0.08"],minimum_sparse_infill_area:"15",mmu_segmented_region_interlocking_depth:"0",mmu_segmented_region_max_width:"0",name:"project_settings",nozzle_diameter:["0.4"],nozzle_flush_dataset:["0"],nozzle_height:"4.76",nozzle_type:["stainless_steel"],nozzle_volume:["92"],nozzle_volume_type:["Standard"],only_one_wall_first_layer:"0",ooze_prevention:"0",other_layers_print_sequence:["0"],other_layers_print_sequence_nums:"0",outer_wall_acceleration:["5000"],outer_wall_jerk:"9",outer_wall_line_width:"0.42",outer_wall_speed:["200"],overhang_1_4_speed:["60"],overhang_2_4_speed:["30"],overhang_3_4_speed:["10"],overhang_4_4_speed:["10"],overhang_threshold_participating_cooling:["95%"],overhang_totally_speed:["10"],override_filament_scarf_seam_setting:"0",physical_extruder_map:["0"],post_process:[],pre_start_fan_time:["0"],precise_outer_wall:"0",precise_z_height:"0",pressure_advance:["0.02"],prime_tower_brim_width:"3",prime_tower_enable_framework:"0",prime_tower_extra_rib_length:"0",prime_tower_fillet_wall:"1",prime_tower_flat_ironing:"0",prime_tower_infill_gap:"150%",prime_tower_lift_height:"-1",prime_tower_lift_speed:"90",prime_tower_max_speed:"90",prime_tower_rib_wall:"1",prime_tower_rib_width:"8",prime_tower_skip_points:"1",prime_tower_width:"35",prime_volume_mode:"Default",print_compatible_printers:["Bambu Lab A1 mini 0.4 nozzle"],print_extruder_id:["1"],print_extruder_variant:["Direct Drive Standard"],print_flow_ratio:"1",print_sequence:"by layer",print_settings_id:"0.16mm Optimal @BBL A1M",printable_area:["0x0","180x0","180x180","0x180"],printable_height:"180",printer_extruder_id:["1"],printer_extruder_variant:["Direct Drive Standard"],printer_model:"Bambu Lab A1 mini",printer_notes:"",printer_settings_id:"Bambu Lab A1 mini 0.4 nozzle",printer_structure:"i3",printer_technology:"FFF",printer_variant:"0.4",printing_by_object_gcode:"",process_notes:"",raft_contact_distance:"0.1",raft_expansion:"1.5",raft_first_layer_density:"90%",raft_first_layer_expansion:"-1",raft_layers:"0",reduce_crossing_wall:"0",reduce_infill_retraction:"1",resolution:"0.012",retract_before_wipe:["0%"],retract_length_toolchange:["2"],retract_lift_above:["0"],retract_lift_below:["179"],retract_restart_extra:["0"],retract_restart_extra_toolchange:["0"],retract_when_changing_layer:["1"],retraction_distances_when_cut:["18"],retraction_length:["0.8"],retraction_minimum_travel:["1"],retraction_speed:["30"],role_base_wipe_speed:"1",scan_first_layer:"0",scarf_angle_threshold:"155",seam_gap:"15%",seam_placement_away_from_overhangs:"0",seam_position:"aligned",seam_slope_conditional:"1",seam_slope_entire_loop:"0",seam_slope_gap:"0",seam_slope_inner_walls:"1",seam_slope_min_length:"10",seam_slope_start_height:"10%",seam_slope_steps:"10",seam_slope_type:"none",silent_mode:"0",single_extruder_multi_material:"1",skeleton_infill_density:"15%",skeleton_infill_line_width:"0.45",skin_infill_density:"15%",skin_infill_depth:"2",skin_infill_line_width:"0.45",skirt_distance:"2",skirt_height:"1",skirt_loops:"0",slice_closing_radius:"0.049",slicing_mode:"regular",slowdown_end_acc:["100000"],slowdown_end_height:["400"],slowdown_end_speed:["1000"],slowdown_start_acc:["100000"],slowdown_start_height:["0"],slowdown_start_speed:["1000"],small_perimeter_speed:["50%"],small_perimeter_threshold:["0"],smooth_coefficient:"80",smooth_speed_discontinuity_area:"1",solid_infill_filament:"0",sparse_infill_acceleration:["100%"],sparse_infill_anchor:"400%",sparse_infill_anchor_max:"20",sparse_infill_density:"15%",sparse_infill_filament:"0",sparse_infill_line_width:"0.45",sparse_infill_pattern:"grid",sparse_infill_speed:["330"],spiral_mode:"0",spiral_mode_max_xy_smoothing:"200%",spiral_mode_smooth:"0",standby_temperature_delta:"-5",start_end_points:["30x-3","54x245"],support_air_filtration:"0",support_angle:"0",support_base_pattern:"default",support_base_pattern_spacing:"2.5",support_bottom_interface_spacing:"0.5",support_bottom_z_distance:"0.16",support_chamber_temp_control:"0",support_cooling_filter:"0",support_critical_regions_only:"0",support_expansion:"0",support_filament:"0",support_interface_bottom_layers:"2",support_interface_filament:"0",support_interface_loop_pattern:"0",support_interface_not_for_body:"1",support_interface_pattern:"auto",support_interface_spacing:"0.5",support_interface_speed:["80"],support_interface_top_layers:"2",support_line_width:"0.42",support_object_first_layer_gap:"0.2",support_object_skip_flush:"0",support_object_xy_distance:"0.35",support_on_build_plate_only:"0",support_remove_small_overhang:"1",support_speed:["150"],support_style:"default",support_threshold_angle:"25",support_top_z_distance:"0.16",support_type:"tree(auto)",symmetric_infill_y_axis:"0",template_custom_gcode:"",thick_bridges:"0",thumbnail_size:["50x50"],time_lapse_gcode:`;===================== date: 20250206 =====================
{if !spiral_mode && print_sequence != "by object"}
; don't support timelapse gcode in spiral_mode and by object sequence for I3 structure printer
; SKIPPABLE_START
; SKIPTYPE: timelapse
M622.1 S1 ; for prev firmware, default turned on
M1002 judge_flag timelapse_record_flag
M622 J1
G92 E0
G1 Z{max_layer_z + 0.4}
G1 X0 Y{first_layer_center_no_wipe_tower[1]} F18000 ; move to safe pos
G1 X-13.0 F3000 ; move to safe pos
M400
M1004 S5 P1  ; external shutter
M400 P300
M971 S11 C11 O0
G92 E0
G1 X0 F18000
M623

; SKIPTYPE: head_wrap_detect
M622.1 S1
M1002 judge_flag g39_3rd_layer_detect_flag
M622 J1
    ; enable nozzle clog detect at 3rd layer
    {if layer_num == 2}
      M400
      G90
      M83
      M204 S5000
      G0 Z2 F4000
      G0 X187 Y178 F20000
      G39 S1 X187 Y178
      G0 Z2 F4000
    {endif}


    M622.1 S1
    M1002 judge_flag g39_detection_flag
    M622 J1
      {if !in_head_wrap_detect_zone}
        M622.1 S0
        M1002 judge_flag g39_mass_exceed_flag
        M622 J1
        {if layer_num > 2}
            G392 S0
            M400
            G90
            M83
            M204 S5000
            G0 Z{max_layer_z + 0.4} F4000
            G39.3 S1
            G0 Z{max_layer_z + 0.4} F4000
            G392 S0
          {endif}
        M623
    {endif}
    M623
M623
; SKIPPABLE_END
{endif}


`,timelapse_type:"0",top_area_threshold:"200%",top_color_penetration_layers:"6",top_one_wall_type:"all top",top_shell_layers:"6",top_shell_thickness:"1",top_solid_infill_flow_ratio:"1",top_surface_acceleration:["2000"],top_surface_jerk:"9",top_surface_line_width:"0.42",top_surface_pattern:"monotonicline",top_surface_speed:["200"],top_z_overrides_xy_distance:"0",travel_acceleration:["10000"],travel_jerk:"9",travel_speed:["700"],travel_speed_z:["0"],tree_support_branch_angle:"45",tree_support_branch_diameter:"2",tree_support_branch_diameter_angle:"5",tree_support_branch_distance:"5",tree_support_wall_count:"-1",upward_compatible_machine:["Bambu Lab P1S 0.4 nozzle","Bambu Lab P1P 0.4 nozzle","Bambu Lab X1 0.4 nozzle","Bambu Lab X1 Carbon 0.4 nozzle","Bambu Lab X1E 0.4 nozzle","Bambu Lab A1 0.4 nozzle","Bambu Lab H2D 0.4 nozzle","Bambu Lab H2D Pro 0.4 nozzle","Bambu Lab H2S 0.4 nozzle","Bambu Lab P2S 0.4 nozzle","Bambu Lab H2C 0.4 nozzle"],use_firmware_retraction:"0",use_relative_e_distances:"1",version:"02.04.00.70",vertical_shell_speed:["80%"],wall_distribution_count:"1",wall_filament:"0",wall_generator:"classic",wall_loops:"2",wall_sequence:"inner wall/outer wall",wall_transition_angle:"10",wall_transition_filter_deviation:"25%",wall_transition_length:"100%",wipe:["1"],wipe_distance:["2"],wipe_speed:"80%",wipe_tower_no_sparse_layers:"0",wipe_tower_rotation_angle:"0",wipe_tower_x:["15"],wipe_tower_y:["220"],wrapping_detection_gcode:"",wrapping_detection_layers:"20",wrapping_exclude_area:[],xy_contour_compensation:"0",xy_hole_compensation:"0",z_direction_outwall_speed_continuous:"0",z_hop:["0.4"],z_hop_types:["Auto Lift"]},filament:{activate_air_filtration:"0",additional_cooling_fan_speed:"70",chamber_temperatures:"0",circle_compensation_speed:"200",close_fan_the_first_x_layers:"1",complete_print_exhaust_fan_speed:"70",cool_plate_temp:"35",cool_plate_temp_initial_layer:"35",counter_coef_1:"0",counter_coef_2:"0.008",counter_coef_3:"-0.041",counter_limit_max:"0.033",counter_limit_min:"-0.035",diameter_limit:"50",during_print_exhaust_fan_speed:"70",eng_plate_temp:"0",eng_plate_temp_initial_layer:"0",fan_cooling_layer_time:"80",fan_max_speed:"80",fan_min_speed:"60",filament_adaptive_volumetric_speed:"0",filament_adhesiveness_category:"100",filament_change_length:"10",filament_cooling_before_tower:"10",filament_cost:"20",filament_density:"1.24",filament_deretraction_speed:"nil",filament_diameter:"1.75",filament_end_gcode:`; filament end gcode 

`,filament_extruder_variant:"Direct Drive Standard",filament_flow_ratio:"0.98",filament_flush_temp:"0",filament_flush_volumetric_speed:"0",filament_ids:"GFL99",filament_is_support:"0",filament_long_retractions_when_cut:"nil",filament_max_volumetric_speed:"12",filament_minimal_purge_on_wipe_tower:"15",filament_pre_cooling_temperature:"0",filament_pre_cooling_temperature_nc:"0",filament_prime_volume:"45",filament_prime_volume_nc:"60",filament_printable:"3",filament_ramming_travel_time:"0",filament_ramming_travel_time_nc:"0",filament_ramming_volumetric_speed:"-1",filament_ramming_volumetric_speed_nc:"-1",filament_retract_before_wipe:"nil",filament_retract_length_nc:"14",filament_retract_restart_extra:"nil",filament_retract_when_changing_layer:"nil",filament_retraction_distances_when_cut:"nil",filament_retraction_length:"nil",filament_retraction_minimum_travel:"nil",filament_retraction_speed:"nil",filament_scarf_gap:"15%",filament_scarf_height:"10%",filament_scarf_length:"10",filament_scarf_seam_type:"none",filament_self_index:"1",filament_settings_id:"Generic PLA @BBL A1M",filament_shrink:"100%",filament_soluble:"0",filament_start_gcode:`; filament start gcode
{if  (bed_temperature[current_extruder] >45)||(bed_temperature_initial_layer[current_extruder] >45)}M106 P3 S255
{elsif(bed_temperature[current_extruder] >35)||(bed_temperature_initial_layer[current_extruder] >35)}M106 P3 S180
{endif};Prevent PLA from jamming


{if activate_air_filtration[current_extruder] && support_air_filtration}
M106 P3 S{during_print_exhaust_fan_speed_num[current_extruder]} 
{endif}`,filament_type:"PLA",filament_velocity_adaptation_factor:"1",filament_vendor:"Generic",filament_wipe:"nil",filament_wipe_distance:"nil",filament_z_hop:"nil",filament_z_hop_types:"nil",full_fan_speed_layer:"0",hole_coef_1:"0",hole_coef_2:"-0.008",hole_coef_3:"0.23415",hole_limit_max:"0.22",hole_limit_min:"0.088",hot_plate_temp:"60",hot_plate_temp_initial_layer:"60",impact_strength_z:"10",long_retractions_when_ec:"0",no_slow_down_for_cooling_on_outwalls:"0",nozzle_temperature:"220",nozzle_temperature_initial_layer:"220",nozzle_temperature_range_high:"240",nozzle_temperature_range_low:"190",overhang_fan_speed:"100",overhang_fan_threshold:"50%",reduce_fan_stop_start_freq:"1",required_nozzle_HRC:"3",retraction_distances_when_ec:"0",slow_down_for_layer_cooling:"1",slow_down_layer_time:"8",slow_down_min_speed:"20",supertack_plate_temp:"45",supertack_plate_temp_initial_layer:"45",temperature_vitrification:"45",textured_plate_temp:"65",textured_plate_temp_initial_layer:"65",volumetric_speed_coefficients:"0 0 0 0 0 0"}};function Q(t,s){let n=t.length;if(n>32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let r=s?Z(s):null,u=r?B.variants[r.material+"-"+r.nozzleDiameter]:null;if(r&&(!u||!/^(Bambu Lab )?A1 mini$/i.test(r.printer)||r.bed.some(_=>_!==180)))throw Error("Bambu\u5C02\u75283MF\u306FA1 mini\u30FBPLA/PETG\u30FB0.4/0.6 mm\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002\u4ED6\u306E\u6761\u4EF6\u306F\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u51FA\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let a={...x.project,...u?.project};n>1&&(a.wipe_tower_x=["10"],a.wipe_tower_y=["8"]),u&&(a.print_compatible_printers=[u.project.printer_settings_id]);for(let[_,l]of Object.entries({...x.filament,...u?.filament}))a[_]=Array(n).fill(l);if(r?.material==="PETG"&&a.curr_bed_type==="Cool Plate"&&Number(a.cool_plate_temp[0])===0){a.curr_bed_type="Textured PEI Plate";for(let _ of["textured_plate_temp","textured_plate_temp_initial_layer"])a[_]=a[_].map(l=>String(Math.min(Number(l),65)))}for(let _ of["inherits_group","different_settings_to_system"]){let[l,c,f]=x.project[_];a[_]=[l,...Array(n).fill(c),f]}a.filament_colour=t,a.default_filament_colour=t,a.filament_self_index=t.map((_,l)=>String(l+1));let[g,h]=x.project.flush_volumes_vector;a.flush_volumes_vector=t.flatMap(()=>[g,h]);let d=x.project.flush_volumes_matrix[1];if(a.flush_volumes_matrix=t.flatMap((_,l)=>t.map((c,f)=>l===f?"0":d)),r){let _=Number(a.min_layer_height?.[0]||.02),l=Number(a.max_layer_height?.[0]||r.nozzleDiameter);if(r.layerHeight<_||r.layerHeight>l)throw Error("\u3053\u306E\u30CE\u30BA\u30EB\u306E\u7A4D\u5C64\u30D4\u30C3\u30C1\u306F "+_+"\u301C"+l+" mm\u3067\u3059\u3002\u5370\u5237\u6761\u4EF6\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002");a.layer_height=String(r.layerHeight),a.wall_loops=String(Math.max(2,Math.ceil(r.minWall/r.nozzleDiameter))),a.print_settings_id="FORMA CAD "+r.material+" "+r.nozzleDiameter+" / "+r.layerHeight,a.inherits_group=[u.project.print_settings_id,...Array(n).fill(u.filament.filament_settings_id),u.project.printer_settings_id]}return a}function V(t){if(t<3)return String(t*4);let s=t-3;return(s%15).toString(16).toUpperCase()+"F".repeat(Math.floor(s/15))+"C"}function z(t,s,n){if(!Number.isSafeInteger(n)||n<0)throw Error("3MF\u306E\u4E09\u89D2\u5F62\u306E\u53C2\u7167\u5148\u304C\u4E0D\u6B63\u3067\u3059");let r=s;do t[s++]=48+n%10,n=Math.floor(n/10);while(n);for(let u=s-1;r<u;r++,u--){let a=t[r];t[r]=t[u],t[u]=a}return s}function*$(t,s,{defaultIndex:n,faces:r}){let u=new TextEncoder,a=[],g=u.encode('<triangle v1="'),h=u.encode('" v2="'),d=u.encode('" v3="'),_=0;for(let l=0;l<s.length;l+=3){let c=r?r[l/3]:n;if(!a[c]){let F=r?' paint_color="'+V(c+1)+'"':"";a[c]=u.encode('" pid="1" p1="'+c+'" p2="'+c+'" p3="'+c+'"'+F+"/>")}let f=a[c];_+g.length+h.length+d.length+48+f.length>t.length&&(yield t.subarray(0,_),_=0),t.set(g,_),_=z(t,_+g.length,s[l]),t.set(h,_),_=z(t,_+h.length,s[l+1]),t.set(d,_),_=z(t,_+d.length,s[l+2]),t.set(f,_),_+=f.length}_&&(yield t.subarray(0,_))}function j(t,{assemblyName:s,bambuA1Mini:n=!1,placement:r,printProfile:u,candidateMetadata:a,filamentOrder:g}={}){let h=[],d=new Map,_=[],l=new Map,c=new Set,f=n&&g?.length>0,F=f?g.map(i=>i.toLowerCase()):[];F.forEach((i,e)=>{d.has(i)||d.set(i,e)});function X(i,e){let o=f?i.toLowerCase():i;if(f){if(c.add(o),Number.isInteger(e)&&F[e]===o)return e;if(!d.has(o))throw Error("\u51FA\u529B\u3059\u308B\u9762\u306E\u8272\u304C\u30D5\u30A3\u30E9\u30E1\u30F3\u30C8\u306E\u4E26\u3073\u306B\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002")}if(!d.has(o)){if(n&&F.length===32)throw Error("Bambu Studio\u306E\u9762\u306E\u8272\u5206\u3051\u306F32\u8272\u307E\u3067\u3067\u3059\u3002\u8272\u6570\u3092\u6E1B\u3089\u3059\u304B\u300C3MF\uFF08\u8272\u4ED8\u304D\uFF09\u300D\u3067\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002");d.set(o,F.length),F.push(o)}return d.get(o)}let k=s&&t.length>1?{id:Symbol(),name:s}:null;for(let[i,e]of t.entries()){let o=X(e.colors?.[0]??e.color,e.filamentSlot),w=!!e.colors||f&&!!e.faceFilamentSlots,y=n?Uint8Array:Uint32Array,p=w?new y(e.triangles.length/3):null;if(p)for(let m=0;m<p.length;m++)p[m]=X(e.colors?.[m]??e.color,e.faceFilamentSlots?.[m]??e.filamentSlot);if(h.push({defaultIndex:o,faces:p}),e.brimWidth!==void 0&&(!Number.isFinite(e.brimWidth)||e.brimWidth<0||e.brimWidth>20))throw Error("3MF\u306E\u30D6\u30EA\u30E0\u5E45\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002");let S={id:i+2,name:e.name,filament:o+1,brimWidth:e.brimWidth,disableAutoSupport:e.disableAutoSupport===!0},G=e.disableAutoSupport===!0||e.brimWidth!==void 0?e.group||{id:Symbol(),name:e.name}:k||e.group;if(G){let m=l.get(G.id);if(m||(m={id:t.length+2+l.size,name:G.name,filament:S.filament,disableAutoSupport:e.disableAutoSupport===!0,brimWidth:e.brimWidth,parts:[]},l.set(G.id,m),_.push(m)),m.brimWidth!==e.brimWidth||m.disableAutoSupport!==(e.disableAutoSupport===!0))throw Error("\u540C\u3058\u5370\u5237\u30DC\u30C7\u30A3\u5185\u3067\u30D6\u30EA\u30E0\u30FB\u30B5\u30DD\u30FC\u30C8\u8A2D\u5B9A\u304C\u7570\u306A\u308A\u307E\u3059\u3002");m.parts.push(S)}else _.push(S)}let A=new Set(F.map(L)),P=new Set(F.filter(i=>!D(i))),C=F.map(i=>{let e=L(i);if(!f&&D(i)&&P.has(e)){let o=parseInt(e.slice(1),16);do o=(o-1+16777216)%16777216,e="#"+o.toString(16).padStart(6,"0");while(A.has(e));A.add(e)}return P.add(e),e.toUpperCase()}),N=C.map(i=>'<m:color color="'+i+'FF"/>').join(""),O=r?' transform="'+[r.scale,0,0,0,r.scale,0,0,0,r.scale,...r.offset].join(" ")+'"':"",Y=_.map(({id:i})=>'<item objectid="'+i+'"'+O+"/>").join(""),I=n?'<metadata name="Application">BambuStudio-02.04.00.70</metadata><metadata name="Designer">FORMA CAD</metadata><metadata name="BambuStudio:3mfVersion">1</metadata>':'<metadata name="Application">FormaCAD</metadata>'+(l.size?'<metadata name="BambuStudio:3mfVersion">1</metadata>':"");function*J(){let i=n?new Uint8Array(131072):null;yield'<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="ja" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:forma="urn:forma-cad:metadata" requiredextensions="m">'+I+(a?'<metadata name="forma:Candidate" preserve="1">'+E(JSON.stringify(a))+"</metadata>":"")+'<resources><m:colorgroup id="1">'+N+"</m:colorgroup>";for(let[e,o]of t.entries()){let{defaultIndex:w,faces:y}=h[e];yield'<object id="'+(e+2)+'" type="model" name="'+E(o.name)+'" pid="1" pindex="'+w+'"><mesh><vertices>';for(let p=0;p<o.vertices.length;p+=3){let S=o.vertices[p],G=o.vertices[p+1],m=o.vertices[p+2];yield'<vertex x="'+S+'" y="'+G+'" z="'+m+'"/>'}if(yield"</vertices><triangles>",n)yield*$(i,o.triangles,h[e]);else for(let p=0;p<o.triangles.length;p+=3){let S=o.triangles[p],G=o.triangles[p+1],m=o.triangles[p+2],v=y?y[p/3]:w;yield'<triangle v1="'+S+'" v2="'+G+'" v3="'+m+'" pid="1" p1="'+v+'" p2="'+v+'" p3="'+v+'"/>'}yield"</triangles></mesh></object>"}for(let e of l.values())yield'<object id="'+e.id+'" type="model" name="'+E(e.name)+'"><components>'+e.parts.map(o=>'<component objectid="'+o.id+'"/>').join("")+"</components></object>";yield"</resources><build>"+Y+"</build></model>"}let M=(i,e)=>'<metadata key="'+i+'" value="'+E(String(e))+'"/>',T=_.map(i=>'<object id="'+i.id+'">'+M("name",i.name)+M("extruder",i.filament??1)+(i.disableAutoSupport?M("enable_support","0"):"")+(i.brimWidth!==void 0||i.disableAutoSupport?M("brim_type",(i.brimWidth??2.5)>0?"outer_only":"no_brim")+M("brim_width",i.brimWidth??2.5):"")+(i.parts||[]).map(e=>'<part id="'+e.id+'" subtype="normal_part">'+M("name",e.name)+M("extruder",e.filament)+M("matrix","1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1")+"</part>").join("")+"</object>").join(""),W="<plate>"+M("plater_id",1)+_.map((i,e)=>"<model_instance>"+M("object_id",i.id)+M("instance_id",0)+M("identify_id",e+1)+"</model_instance>").join("")+"</plate>",b={};return u&&(b["Metadata/forma_print_profile.json"]=JSON.stringify(Z(u))),(n||l.size)&&(b["Metadata/model_settings.config"]='<?xml version="1.0" encoding="UTF-8"?><config>'+T+W+"</config>"),n&&(b["Metadata/project_settings.config"]=JSON.stringify(Q(C,u))),{model:J,config:b,colorCount:f?c.size:d.size}}function ee(t,s){let{model:n,config:r,colorCount:u}=j(t,s);return{data:q(n,r),colorCount:u}}async function q0(t,s={}){let{isCurrent:n,background:r,...u}=s,a=async()=>{let{model:h,config:d,colorCount:_}=j(t,s);return{data:await K(h,d,n,s.asBlob),colorCount:_}};if(!H(t,r))return a();let g=t.map(({exportRepair:h,brep:d,sourceRanges:_,brushBaseColors:l,...c})=>c);return R("\u8272\u4ED8\u304D3MF\u306E\u5909\u63DB\u3068\u5727\u7E2E","3mf",{parts:g,options:u},a,n,r)}async function K0(t,s){return ee(await U(t,s))}export{V as a,ee as b,q0 as c,K0 as d};
