/**
 * Comprehensive curriculum, quest campaign (COC 1–4), Field Guide, Pre/Post tests,
 * Badges, and Research Paper / ISO/IEC 25010 dataset.
 */
(function (global) {
  'use strict';

  var CHAPTERS = [
    {
      id: 'coc1',
      cocCode: 'COC 1',
      realm: 'Hardware Citadel',
      title: 'Install and Configure Computer Systems',
      subtitle: 'ESD safety, hand tools, motherboard components, BIOS/UEFI, and OS setup.',
      mentor: 'Engr. Reyes · Lab Lead',
      mentorInitials: 'ER',
      rewardBadge: 'silicon_squire',
      quests: [
        {
          id: 'coc1_q1',
          title: 'Quest 1.1: ESD Protocol & Tool Belt',
          type: 'scenario',
          xp: 100,
          briefing: 'Calamba Integrated School ICT Lab Room 204 just received new desktop kits. Before opening any chassis, prove you can enforce electrostatic discharge (ESD) safety and choose the right tools.',
          steps: [
            {
              prompt: 'Before touching the motherboard or CPU inside an open system unit, which safety gear MUST you wear and attach to a grounded metal part of the chassis?',
              options: [
                'Anti-static wrist strap (ESD strap)',
                'Insulated leather welding gloves',
                'Standard cotton laboratory coat only',
                'Magnetic wrist band for holding screws'
              ],
              answer: 0,
              hint: 'Think of the tool specifically engineered to equalize electrical charge between your body and the chassis.',
              explanation: 'An anti-static wrist strap safely drains static electricity to ground, preventing invisible ESD damage to sensitive CMOS/IC chips.'
            },
            {
              prompt: 'A student needs to check whether a Power Supply Unit (PSU) is delivering accurate +12V, +5V, and +3.3V DC rails. Which diagnostic tool is required?',
              options: [
                'RJ45 Crimping Tool',
                'Digital Multimeter',
                'Loopback Plug',
                'Punch-down Impact Tool'
              ],
              answer: 1,
              hint: 'This instrument measures voltage (V), current (A), and resistance (Ω).',
              explanation: 'A Digital Multimeter set to DC Voltage checks PSU rails accurately (+12V, +5V, +3.3V within ±5% tolerance).'
            },
            {
              prompt: 'Which tool should NEVER be used directly inside a PC case because its magnetic tip or static buildup can damage storage media or circuitry?',
              options: [
                'Standard Phillips #2 non-magnetic screwdriver',
                'Compressed air duster held upright',
                'Standard household vacuum cleaner nozzle',
                'Anti-static mat'
              ],
              answer: 2,
              hint: 'High-velocity air through plastic nozzles generates heavy static electricity.',
              explanation: 'Ordinary household vacuum cleaners create massive static buildup at the plastic nozzle; technicians use compressed air or ESD-safe vacuums.'
            }
          ]
        },
        {
          id: 'coc1_q2',
          title: 'Quest 1.2: Anatomy of the System Board',
          type: 'scenario',
          xp: 120,
          briefing: 'Identify core hardware components, storage interfaces, and firmware basics before assembling the student workstations.',
          steps: [
            {
              prompt: 'Which component holds volatile working memory for active applications and must be seated into notched DIMM slots until both retention latches click?',
              options: [
                'RAM (Random Access Memory)',
                'BIOS CMOS Battery (CR2032)',
                'M.2 NVMe Solid-State Drive',
                'Northbridge Heat Sink'
              ],
              answer: 0,
              hint: 'Data here clears when power turns off; dual-channel kits often use slots A2 and B2.',
              explanation: 'RAM modules fit keyed DIMM slots in one orientation only and hold active OS and application data.'
            },
            {
              prompt: 'When replacing a CPU cooler on a processor, what material fills microscopic air gaps between the CPU Integrated Heat Spreader (IHS) and the heatsink base?',
              options: [
                'Silicone adhesive tape',
                'Thermal paste (thermal compound)',
                'Isopropyl alcohol',
                'Dielectric grease'
              ],
              answer: 1,
              hint: 'Only a pea-sized drop is applied in the center to maximize heat transfer.',
              explanation: 'Thermal paste eliminates microscopic air pockets and conducts heat efficiently from the CPU IHS into the cooler.'
            },
            {
              prompt: 'Before installing Windows/Linux from a bootable USB flash drive on a newly built PC, where do you configure the Boot Order and verify detected drives?',
              options: [
                'Windows Device Manager',
                'BIOS / UEFI Setup Utility',
                'Command Prompt ipconfig',
                'Active Directory Users and Computers'
              ],
              answer: 1,
              hint: 'Accessed at startup via keys like F2, Del, or F10.',
              explanation: 'UEFI/BIOS initializes hardware during POST and lets you set the USB drive as primary boot media.'
            }
          ]
        },
        {
          id: 'coc1_q3',
          title: 'Boss Quest 1.3: Mini-Actualization — PC Assembly Bench',
          type: 'lab',
          labId: 'hardware',
          xp: 180,
          briefing: 'Time for hands-on mini actualization! Equip your ESD wrist strap first, then install every core hardware component into the correct motherboard socket/slot in safe order.'
        }
      ]
    },
    {
      id: 'coc2',
      cocCode: 'COC 2',
      realm: 'Network Nexus',
      title: 'Set-Up Computer Networks',
      subtitle: 'UTP cabling (T568A/T568B), switches & routers, IPv4 addressing, and connectivity tests.',
      mentor: 'Ms. Santos · NetOps Lead',
      mentorInitials: 'MS',
      rewardBadge: 'packet_paladin',
      quests: [
        {
          id: 'coc2_q1',
          title: 'Quest 2.1: Structured Cabling & Hardware',
          type: 'scenario',
          xp: 110,
          briefing: 'The ICT laboratory needs new Cat6 UTP patch cables linking workstations to the Layer-2 switch.',
          steps: [
            {
              prompt: 'Which network device forwards frames within a Local Area Network (LAN) using MAC addresses, allowing multiple classroom PCs to share one uplink?',
              options: [
                'Network Switch',
                'Uninterruptible Power Supply (UPS)',
                'Optical Disc Drive',
                'VGA Splitter'
              ],
              answer: 0,
              hint: 'Unlike a hub, it learns MAC addresses per port to prevent collisions.',
              explanation: 'A Switch operates at Data Link Layer (Layer 2), forwarding frames only to the destination port based on its MAC table.'
            },
            {
              prompt: 'In the standard TIA/EIA-568B (T568B) pinout used for straight-through Ethernet patch cables, what is the color of Pin 1 and Pin 2?',
              options: [
                'White-Green, Green',
                'White-Orange, Orange',
                'White-Blue, Blue',
                'Brown, White-Brown'
              ],
              answer: 1,
              hint: 'T568B starts with the Orange pair on pins 1 and 2.',
              explanation: 'T568B order (Pins 1–8): White-Orange, Orange, White-Green, Blue, White-Blue, Green, White-Brown, Brown.'
            },
            {
              prompt: 'When connecting two UNLIKE devices (e.g., a Workstation PC to a Network Switch), which UTP cable configuration is standard?',
              options: [
                'Straight-Through Cable (T568B on both ends)',
                'Rollover Console Cable',
                'Coaxial RG-6 Cable',
                'Token Ring Shielded Cable'
              ],
              answer: 0,
              hint: 'Both ends share the identical pinout standard.',
              explanation: 'A Straight-Through cable uses the same standard (usually T568B) on both RJ45 ends to connect PCs to switches or routers.'
            }
          ]
        },
        {
          id: 'coc2_q2',
          title: 'Quest 2.2: IPv4 Addressing & Ping Diagnostics',
          type: 'scenario',
          xp: 120,
          briefing: 'Workstation-04 cannot reach the school router at 192.168.10.1. Check IPv4 rules and troubleshoot connectivity.',
          steps: [
            {
              prompt: 'If the lab router (Default Gateway) is 192.168.10.1 with Subnet Mask 255.255.255.0 (/24), which static IPv4 address puts Workstation-04 on the SAME subnet without conflict?',
              options: [
                '192.168.10.25',
                '192.168.20.25',
                '192.168.10.1',
                '192.168.10.255'
              ],
              answer: 0,
              hint: 'First three octets must match 192.168.10, avoiding .0 (network), .1 (gateway), and .255 (broadcast).',
              explanation: '192.168.10.25 sits cleanly inside the 192.168.10.0/24 host range (.2–.254) without colliding with the gateway (.1).'
            },
            {
              prompt: 'Which Windows/Linux CLI command tests end-to-end ICMP reachability and round-trip latency to another IP address?',
              options: [
                'ping 192.168.10.1',
                'chkdsk C:',
                'format D:',
                'diskpart'
              ],
              answer: 0,
              hint: 'Sends Echo Request packets and listens for Echo Replies.',
              explanation: 'ping sends ICMP Echo Requests to verify Layer-3 connectivity and packet loss.'
            },
            {
              prompt: 'Which command displays a Windows workstation’s current IPv4 address, Subnet Mask, Default Gateway, and DNS servers?',
              options: [
                'ipconfig /all',
                'sfc /scannow',
                'msconfig',
                'taskmgr'
              ],
              answer: 0,
              hint: 'Starts with "ip" and ends with "config".',
              explanation: 'ipconfig /all reveals full adapter TCP/IP configuration including MAC address, DHCP lease, and DNS.'
            }
          ]
        },
        {
          id: 'coc2_q3',
          title: 'Boss Quest 2.3: Mini-Actualization — RJ45 Crimp & Ping Lab',
          type: 'lab',
          labId: 'network',
          xp: 200,
          briefing: 'Wire all 8 RJ45 pins in valid T568B order, crimp & run the continuity LED tester, then assign a valid IPv4 address and ping the gateway!'
        }
      ]
    },
    {
      id: 'coc3',
      cocCode: 'COC 3',
      realm: 'Server Sanctum',
      title: 'Set-Up Computer Servers',
      subtitle: 'Server infrastructure, DHCP/DNS/AD roles, access permissions, and 3-2-1 backup procedures.',
      mentor: 'Sir Mendoza · Systems Admin',
      mentorInitials: 'SM',
      rewardBadge: 'server_sentinel',
      quests: [
        {
          id: 'coc3_q1',
          title: 'Quest 3.1: Server Infrastructure & Roles',
          type: 'scenario',
          xp: 120,
          briefing: 'Calamba Integrated School is deploying a centralized lab server. Match each network role and hardware protection component.',
          steps: [
            {
              prompt: 'Which server role automatically leases IP addresses, subnet masks, default gateways, and DNS servers to client PCs when they join the network?',
              options: [
                'DHCP (Dynamic Host Configuration Protocol)',
                'SMTP (Simple Mail Transfer Protocol)',
                'BIOS POST Service',
                'Print Spooler'
              ],
              answer: 0,
              hint: 'D stands for Dynamic, H for Host.',
              explanation: 'DHCP removes manual IP entry errors by dynamically assigning valid IP leases from a defined scope.'
            },
            {
              prompt: 'What role translates human-friendly hostnames (like portal.cis.local) into numeric IP addresses (like 192.168.10.5)?',
              options: [
                'DNS (Domain Name System)',
                'RAID 0 Striping',
                'Telnet Client',
                'VGA Driver'
              ],
              answer: 0,
              hint: 'Acts like the phonebook of a network.',
              explanation: 'DNS resolves domain/host names via A/AAAA records so users do not have to memorize IP addresses.'
            },
            {
              prompt: 'To protect a rack server from sudden brownouts and allow clean shutdown during power outages, what hardware must sit between the wall outlet and server PSU?',
              options: [
                'Uninterruptible Power Supply (UPS)',
                'Passive HDMI Switch',
                'Unshielded Patch Panel',
                'Molex Splitter'
              ],
              answer: 0,
              hint: 'Provides battery backup and surge protection.',
              explanation: 'A UPS supplies immediate battery power during outages, protecting server storage arrays and databases from corruption.'
            }
          ]
        },
        {
          id: 'coc3_q2',
          title: 'Quest 3.2: Backup Strategies & Recovery',
          type: 'scenario',
          xp: 130,
          briefing: 'Ransomware or drive failure could erase student grades and lab images. Configure resilient backup policies.',
          steps: [
            {
              prompt: 'What does the industry-standard "3-2-1 Backup Rule" require?',
              options: [
                '3 copies of data, on 2 different media types, with 1 copy stored off-site',
                '3 passwords, 2 USB ports, 1 monitor',
                '3 switches, 2 routers, 1 patch panel',
                '3 incremental backups every 21 months'
              ],
              answer: 0,
              hint: '3 copies · 2 media · 1 off-site.',
              explanation: 'The 3-2-1 Rule guards against both single drive failures and local disasters (fire, theft, or local ransomware).'
            },
            {
              prompt: 'Which backup type backs up ONLY the files modified since the LAST FULL backup (making recovery faster with just 2 sets: last full + latest differential)?',
              options: [
                'Differential Backup',
                'Mirror Raid 0',
                'Disk Defragmentation',
                'Cold Reboot'
              ],
              answer: 0,
              hint: 'Differs from Incremental because it always compares back to the last Full backup.',
              explanation: 'Differential backup copies everything changed since the last Full backup—requiring only the last Full + last Differential to restore.'
            },
            {
              prompt: 'In Active Directory / File Server permissions, granting students "Read & Execute" on a shared Lab Resources folder while giving teachers "Modify" enforces which security principle?',
              options: [
                'Principle of Least Privilege',
                'Open Guest Access',
                'IP Spoofing',
                'Overclocking'
              ],
              answer: 0,
              hint: 'Users receive only the minimum permissions needed for their role.',
              explanation: 'Least Privilege prevents accidental deletion or tampering of shared instructional files.'
            }
          ]
        },
        {
          id: 'coc3_q3',
          title: 'Boss Quest 3.3: Mini-Actualization — Server & Backup Console',
          type: 'lab',
          labId: 'server',
          xp: 210,
          briefing: 'Provision the DHCP scope, add the DNS A-Record for cis-portal.local, assign least-privilege folder access, and verify the 3-2-1 Backup policy!'
        }
      ]
    },
    {
      id: 'coc4',
      cocCode: 'COC 4',
      realm: 'Diagnostic Foundry',
      title: 'Maintain and Repair Computer Systems & Networks',
      subtitle: 'Preventive maintenance, POST beep codes, fault isolation, and system recovery.',
      mentor: 'Engr. Bautista · Repair Lead',
      mentorInitials: 'EB',
      rewardBadge: 'systems_grandmaster',
      quests: [
        {
          id: 'coc4_q1',
          title: 'Quest 4.1: POST Diagnostics & Beep Codes',
          type: 'scenario',
          xp: 120,
          briefing: 'Several school PCs fail to boot during practical exam day. Interpret hardware symptoms quickly.',
          steps: [
            {
              prompt: 'A PC powers on (fans spin) with NO display and emits repeating memory beep codes. What is the FIRST non-destructive troubleshooting check?',
              options: [
                'Power off, unplug, ground yourself, and reseat/clean the RAM modules',
                'Immediately format the hard drive',
                'Replace the monitor power cord while the PC stays on',
                'Delete Windows System32 files'
              ],
              answer: 0,
              hint: 'Oxidized gold contacts or loose DIMMs are the most common cause.',
              explanation: 'Reseating RAM modules (and gently cleaning contacts if needed) resolves most no-POST memory beep issues.'
            },
            {
              prompt: 'A workstation suddenly shuts down after 4 minutes of heavy use and BIOS reports CPU temperature at 98°C. What is the likeliest root cause?',
              options: [
                'Failed CPU fan, clogged heatsink dust, or dried thermal paste',
                'Wrong IPv4 Subnet Mask',
                'Missing RJ45 boot',
                'Disabled NumLock key'
              ],
              answer: 0,
              hint: 'Thermal throttling triggers emergency shutdown to protect silicon.',
              explanation: 'Dust-clogged fins, stalled cooling fans, or dried thermal compound cause rapid overheating and thermal shutdown.'
            },
            {
              prompt: 'Which Windows command-line utility scans protected operating system files and repairs corrupted Windows system components?',
              options: [
                'sfc /scannow',
                'ping -t 127.0.0.1',
                'netstat -an',
                'arp -a'
              ],
              answer: 0,
              hint: 'SFC stands for System File Checker.',
              explanation: 'sfc /scannow checks integrity of protected Windows OS files and restores corrupted ones from cache.'
            }
          ]
        },
        {
          id: 'coc4_q2',
          title: 'Quest 4.2: Preventive Maintenance & Network Repair',
          type: 'scenario',
          xp: 130,
          briefing: 'Keep the computer laboratory running reliably across semesters using scheduled maintenance.',
          steps: [
            {
              prompt: 'Which set represents proper HARDWARE preventive maintenance for school desktops?',
              options: [
                'Clearing dust with compressed air, inspecting fans/cables, checking S.M.A.R.T. drive health, and verifying thermal temps',
                'Spraying water inside the power supply',
                'Disabling antivirus and firewall permanently',
                'Leaving BIOS CMOS battery dead indefinitely'
              ],
              answer: 0,
              hint: 'Combine physical dust control with proactive hardware health monitoring.',
              explanation: 'Regular dust clearing, airflow inspection, and SMART drive checks prevent sudden lab downtime.'
            },
            {
              prompt: 'If a workstation can ping 127.0.0.1 (loopback) and 192.168.10.1 (gateway) successfully, but fails to load websites by domain name (e.g., deped.gov.ph), which service is most likely misconfigured?',
              options: [
                'DNS Server configuration',
                'CPU thermal paste',
                'SATA power cable',
                'Mouse DPI setting'
              ],
              answer: 0,
              hint: 'IP connectivity works, only name-to-IP resolution fails.',
              explanation: 'Successful IP ping proves physical/L2/L3 connectivity; failure on domain names points directly to DNS settings.'
            },
            {
              prompt: 'What does a digital multimeter reading of +10.2V on the +12V PSU rail indicate?',
              options: [
                'Out-of-tolerance undervoltage (ATX spec allows ±5%, i.e., 11.40V to 12.60V) — PSU needs replacement',
                'Perfectly healthy ATX power supply',
                'Normal AC wall outlet frequency',
                'CPU clock multiplier is locked'
              ],
              answer: 0,
              hint: '±5% of 12V is 11.4V to 12.6V.',
              explanation: 'At 10.2V, the +12V rail violates the ±5% ATX specification (11.4V–12.6V) and causes random reboots or drive failure.'
            }
          ]
        },
        {
          id: 'coc4_q3',
          title: 'Boss Quest 4.3: Mini-Actualization — Fault Isolation Bench',
          type: 'lab',
          labId: 'diagnostic',
          xp: 220,
          briefing: 'Inspect 3 broken ICT Lab workstations using the Beep Decoder, Multimeter, and Thermal Probe, then select the exact corrective repair for each!'
        }
      ]
    }
  ];

  var FIELD_GUIDE_COMPETENCY_SCOPES = [
    {
      scope: '1. Basic Competencies',
      focus: 'Workplace Readiness & OHS',
      details: 'Occupational Health & Safety (OHS), 5S lab organization, ESD precautions, and collaborative IT communication in school & enterprise setups.'
    },
    {
      scope: '2. Common Competencies',
      focus: '3 Core Common Scopes (SOP 1.3)',
      details: 'Using Hand Tools & Testing Equipment, Performing Mensuration & Calculation (storage, voltage, subnetting), and Interpreting Technical Drawings / Terminating & Testing Circuits.'
    },
    {
      scope: '3. Core Competencies (COC 1–4)',
      focus: 'TESDA CSS NC II Clusters',
      details: 'COC 1 Install & Configure Systems · COC 2 Set-Up Networks · COC 3 Set-Up Servers & Backups · COC 4 Maintain & Repair Systems & Networks.'
    }
  ];

  var FIELD_GUIDE_ITEMS = [
    {
      id: 'fg_comp_scopes',
      category: 'competencies',
      title: 'CSS Competency Framework (Basic, Common & COC 1–4)',
      tag: 'SOP 1.3 Core Scope',
      summary: 'How DepEd/TESDA Computer Systems Servicing organizes technical knowledge before hands-on servicing.',
      bullets: [
        'Common Scope A — Hand Tools & ESD Safety: Proper selection, inspection, and grounded handling.',
        'Common Scope B — Mensuration & Technical Diagrams: Binary/decimal conversion, Ohm’s law / PSU rail tolerances (±5%), network schematics.',
        'Common Scope C — Termination & Testing: UTP crimping, continuity checks, component testing before live power-on.',
        'Core Clusters (COC 1–4): Assembly/OS, Networking, Servers/Backup, and Maintenance/Repair.'
      ],
      quickCheck: {
        q: 'Which Common Competency skill ensures you verify PSU voltage tolerances and storage capacities accurately?',
        options: ['Performing Mensuration & Calculation', 'Graphic Video Editing', 'Social Media Marketing'],
        answer: 0
      }
    },
    {
      id: 'fg_mobo_cpu',
      category: 'hardware',
      title: 'Motherboard, CPU & Chipset Architecture',
      tag: 'SOP 1.1 & 1.2',
      summary: 'The central printed circuit board interconnecting CPU socket, VRM power phases, DIMM slots, M.2, and PCIe buses.',
      bullets: [
        'CPU Socket (LGA / AM4 / AM5): Match notch/triangle alignment; never force pins.',
        '24-pin ATX & 4/8-pin EPS: Primary motherboard and dedicated CPU power rails.',
        'CMOS CR2032 Battery: Retains UEFI/BIOS settings and Real-Time Clock when unplugged.',
        'PCIe x16 & M.2 NVMe: High-speed expansion lanes for discrete GPU and NVMe SSDs.'
      ],
      quickCheck: {
        q: 'Which connector supplies dedicated power specifically to the processor VRM?',
        options: ['4/8-pin EPS CPU Power', '3-pin Case Fan Header', 'SATA Data Cable'],
        answer: 0
      }
    },
    {
      id: 'fg_ram_storage',
      category: 'hardware',
      title: 'RAM, SSD/HDD & Power Supply Unit (PSU)',
      tag: 'SOP 1.1 & 1.2',
      summary: 'Volatile working memory, non-volatile storage tiers, and regulated DC power conversion.',
      bullets: [
        'DDR4/DDR5 RAM: Volatile memory; install matching sticks in dual-channel slots (usually A2/B2).',
        'NVMe M.2 vs SATA SSD/HDD: NVMe uses PCIe lanes for higher throughput than 6 Gbps SATA.',
        'PSU Rails: Converts AC mains (220V PH) into +12V, +5V, and +3.3V DC within ±5% ATX spec.',
        'Failure signs: Random reboots under load often trace to failing PSU rails or loose RAM.'
      ],
      quickCheck: {
        q: 'What happens to data stored in RAM when the workstation loses electrical power?',
        options: ['It clears because RAM is volatile memory', 'It moves permanently to the CMOS battery', 'It converts into BIOS firmware'],
        answer: 0
      }
    },
    {
      id: 'fg_tools_esd',
      category: 'tools',
      title: 'ESD Protection, Hand Tools & Diagnostic Gear',
      tag: 'SOP 1.2 & Scope',
      summary: 'Essential toolkit used safely in the Calamba Integrated School ICT servicing bench.',
      bullets: [
        'ESD Wrist Strap & Mat: Bleeds static safely via 1 MΩ resistor to chassis ground.',
        'Phillips #1 / #2 & Torx Drivers: Properly sized tips prevent stripped motherboard standoff screws.',
        'Digital Multimeter: Tests PSU DC voltage rails, fuse continuity, and battery health.',
        'RJ45 Crimper, Wire Stripper & LAN Cable Tester: Terminates and validates UTP pins 1–8.'
      ],
      quickCheck: {
        q: 'Why does an ESD wrist strap contain an internal 1-megaohm safety resistor?',
        options: ['To drain static safely without shocking the technician', 'To boost AC wall voltage', 'To magnetize screwdriver tips'],
        answer: 0
      }
    },
    {
      id: 'fg_cabling_t568b',
      category: 'network',
      title: 'Structured Cabling: T568A vs T568B & Network Devices',
      tag: 'COC 2 · SOP 1.1',
      summary: 'Twisted-pair pinouts and Layer-2 / Layer-3 infrastructure connecting a school computer lab.',
      bullets: [
        'T568B (Pins 1–8): W-Orange, Orange, W-Green, Blue, W-Blue, Green, W-Brown, Brown.',
        'T568A (Pins 1–8): W-Green, Green, W-Orange, Blue, W-Blue, Orange, W-Brown, Brown.',
        'Straight-Through (T568B–T568B): Connects PC/Server to Switch; Crossover (T568A–T568B): legacy PC-to-PC.',
        'Switch vs Router: Switch connects devices inside one LAN (MAC); Router routes traffic between networks (IP).'
      ],
      quickCheck: {
        q: 'Which two pins carry the Green pair in a standard T568B cable?',
        options: ['Pins 3 and 6', 'Pins 1 and 2', 'Pins 7 and 8'],
        answer: 0
      }
    },
    {
      id: 'fg_ip_cli',
      category: 'network',
      title: 'IPv4 Addressing, Subnetting & CLI Diagnostics',
      tag: 'COC 2 & 4',
      summary: 'Core IP rules and terminal commands for verifying and isolating network faults.',
      bullets: [
        'IPv4 + Subnet Mask (/24 = 255.255.255.0): Defines network prefix vs usable host range (.1–.254).',
        'Default Gateway: Router IP enabling traffic to reach outside subnets or the internet.',
        'ipconfig /all: Checks local IP, MAC, DHCP lease, and DNS server addresses.',
        'ping / tracert / nslookup: Tests loopback (127.0.0.1), gateway reachability, path hops, and DNS.'
      ],
      quickCheck: {
        q: 'Which IPv4 address tests your own PC’s local TCP/IP network stack?',
        options: ['127.0.0.1 (Loopback)', '255.255.255.255', '0.0.0.0'],
        answer: 0
      }
    },
    {
      id: 'fg_server_infra',
      category: 'server',
      title: 'Server Infrastructure: DHCP, DNS, AD & UPS',
      tag: 'COC 3 · SOP 1.1–1.2',
      summary: 'Core services hosted on school or enterprise servers for centralized management.',
      bullets: [
        'DHCP Server: Dynamically leases IP addresses from a pool while reserving static IPs for servers/printers.',
        'DNS Server: Resolves local/external domain names (A, CNAME, MX records) to IP addresses.',
        'Active Directory / Directory Service: Central authentication, user groups, and shared folder permissions.',
        'Rack Server + UPS + Patch Panel: Clean airflow, structured cabling, and battery-backed uptime.'
      ],
      quickCheck: {
        q: 'If client PCs receive 169.254.x.x (APIPA) addresses automatically, which server service is unreachable?',
        options: ['DHCP Server', 'Print Spooler', 'Audio Service'],
        answer: 0
      }
    },
    {
      id: 'fg_backup_proc',
      category: 'server',
      title: 'Backup Procedures & Disaster Recovery',
      tag: 'COC 3 & 4 · SOP 1.1',
      summary: 'Systematic data protection strategies to prevent permanent data loss from hardware failure or malware.',
      bullets: [
        '3-2-1 Backup Rule: 3 total copies, 2 different storage media, 1 off-site/air-gapped copy.',
        'Full Backup: Copies all selected data; fastest to restore, largest storage size.',
        'Incremental Backup: Copies only changes since the LAST backup (full or incremental); smallest size, needs full + all incrementals.',
        'Differential Backup: Copies changes since the LAST FULL backup; restores with just Last Full + Latest Differential.'
      ],
      quickCheck: {
        q: 'Which backup type needs ONLY the last Full backup plus the most recent single backup set to perform a complete restore?',
        options: ['Differential Backup', 'Incremental Backup', 'RAID 0 Stripe'],
        answer: 0
      }
    }
  ];

  // Parallel Pre-Test (12 items) and Post-Test (12 items) mapped directly to SOP 1.1–1.4
  var PRE_TEST_QUESTIONS = [
    // SOP 1.1: Understanding hardware, network config, servers, backup
    {
      id: 'pre_1', domain: 'sop1_1', domainLabel: '1.1 Hardware, Network, Servers & Backup',
      q: 'What is the primary purpose of thermal paste applied between a CPU and its heatsink?',
      options: ['Conduct heat efficiently by filling microscopic air gaps', 'Glue the CPU permanently into the socket', 'Increase RAM clock speed directly', 'Protect against internet malware'],
      answer: 0
    },
    {
      id: 'pre_2', domain: 'sop1_1', domainLabel: '1.1 Hardware, Network, Servers & Backup',
      q: 'Which network service automatically assigns IPv4 addresses, subnet masks, and default gateways to client computers?',
      options: ['DHCP', 'HDMI', 'CMOS', 'POST'],
      answer: 0
    },
    {
      id: 'pre_3', domain: 'sop1_1', domainLabel: '1.1 Hardware, Network, Servers & Backup',
      q: 'Under the 3-2-1 backup procedure, what does the "1" stand for?',
      options: ['1 copy stored off-site (away from primary location)', '1 backup per year only', '1 hard drive inside the same chassis', '1 password shared by everyone'],
      answer: 0
    },
    // SOP 1.2: Identifying hardware, network, and server infrastructure
    {
      id: 'pre_4', domain: 'sop1_2', domainLabel: '1.2 Identifying Infrastructure',
      q: 'Which device connects multiple computers within a Local Area Network (LAN) and forwards frames using MAC addresses?',
      options: ['Network Switch', 'Power Supply Unit', 'Optical Mouse', 'Thermal Sensor'],
      answer: 0
    },
    {
      id: 'pre_5', domain: 'sop1_2', domainLabel: '1.2 Identifying Infrastructure',
      q: 'On a modern motherboard, where is a high-speed NVMe Solid-State Drive mounted directly without SATA data cables?',
      options: ['M.2 Slot', 'DIMM Slot', '24-pin ATX Header', 'RJ45 Port'],
      answer: 0
    },
    {
      id: 'pre_6', domain: 'sop1_2', domainLabel: '1.2 Identifying Infrastructure',
      q: 'Which critical server infrastructure device provides temporary battery power during blackouts to avoid database corruption?',
      options: ['Uninterruptible Power Supply (UPS)', 'Crimping Tool', 'Patch Cable Boot', 'CMOS Jumper'],
      answer: 0
    },
    // SOP 1.3: Understanding 3 scopes & Core Common Competency of CSS
    {
      id: 'pre_7', domain: 'sop1_3', domainLabel: '1.3 CSS Competency Scopes',
      q: 'Which CSS Core Competency (COC) focuses specifically on Set-Up Computer Networks including cabling and IP configuration?',
      options: ['COC 2', 'COC 1', 'COC 3', 'COC 4'],
      answer: 0
    },
    {
      id: 'pre_8', domain: 'sop1_3', domainLabel: '1.3 CSS Competency Scopes',
      q: 'Using hand tools, performing mensuration/calculation, and terminating/testing circuits belong to which CSS competency category?',
      options: ['Common Competencies', 'Graphic Animation Competencies', 'Culinary Arts Competencies', 'Bookkeeping Competencies'],
      answer: 0
    },
    {
      id: 'pre_9', domain: 'sop1_3', domainLabel: '1.3 CSS Competency Scopes',
      q: 'Before touching internal computer hardware components, what Common/OHS Competency safety step must come first?',
      options: ['Disconnect AC power and wear a grounded anti-static (ESD) wrist strap', 'Overclock the processor', 'Run disk cleanup inside Windows', 'Unplug the monitor VGA cable only'],
      answer: 0
    },
    // SOP 1.4: Performing mini actualization for basic configuring & functionality
    {
      id: 'pre_10', domain: 'sop1_4', domainLabel: '1.4 Basic Configuring & Functionality',
      q: 'What is the correct wire color sequence for Pins 1, 2, 3 in a T568B Ethernet termination?',
      options: ['White-Orange, Orange, White-Green', 'White-Green, Green, White-Orange', 'Blue, White-Blue, Brown', 'Orange, Blue, Green'],
      answer: 0
    },
    {
      id: 'pre_11', domain: 'sop1_4', domainLabel: '1.4 Basic Configuring & Functionality',
      q: 'Your gateway is 192.168.1.1 (subnet mask 255.255.255.0). Which static IP configures a student PC properly on the same LAN?',
      options: ['192.168.1.50', '192.168.5.50', '192.168.1.1', '192.168.1.255'],
      answer: 0
    },
    {
      id: 'pre_12', domain: 'sop1_4', domainLabel: '1.4 Basic Configuring & Functionality',
      q: 'During a diagnostic check, a PC powers on with no video and emits memory error beeps. What is the correct first repair step?',
      options: ['Power off, ground with ESD strap, and reseat the RAM modules', 'Replace the operating system immediately', 'Cut the PSU cables', 'Reset the network switch'],
      answer: 0
    }
  ];

  var POST_TEST_QUESTIONS = [
    // Parallel items aligned 1-to-1 with SOP 1.1–1.4
    {
      id: 'post_1', domain: 'sop1_1', domainLabel: '1.1 Hardware, Network, Servers & Backup',
      q: 'What happens if a technician forgets to apply thermal compound or leaves the plastic film under a CPU heatsink?',
      options: ['Poor heat transfer causes CPU overheating and thermal shutdown', 'Network speeds double', 'BIOS switches automatically to Linux', 'RAM capacity increases'],
      answer: 0
    },
    {
      id: 'post_2', domain: 'sop1_1', domainLabel: '1.1 Hardware, Network, Servers & Backup',
      q: 'Which server service resolves a local server hostname like cis-portal.local into its IP address 192.168.10.10?',
      options: ['DNS', 'DHCP', 'PSU', 'ESD'],
      answer: 0
    },
    {
      id: 'post_3', domain: 'sop1_1', domainLabel: '1.1 Hardware, Network, Servers & Backup',
      q: 'Which backup type copies all changes made since the LAST FULL backup, letting you restore using just two backup sets?',
      options: ['Differential Backup', 'Empty Backup', 'RAM Cache', 'Loopback Copy'],
      answer: 0
    },
    {
      id: 'post_4', domain: 'sop1_2', domainLabel: '1.2 Identifying Infrastructure',
      q: 'Which infrastructure component connects a local school LAN to external networks or the internet and routes IP packets?',
      options: ['Router', 'CMOS Battery', 'SATA Data Cable', 'CPU Cooler'],
      answer: 0
    },
    {
      id: 'post_5', domain: 'sop1_2', domainLabel: '1.2 Identifying Infrastructure',
      q: 'Into which motherboard expansion slot is a dedicated graphics card (GPU) normally installed?',
      options: ['PCIe x16 Slot', 'DDR DIMM Slot', 'CR2032 Holder', 'PS/2 Port'],
      answer: 0
    },
    {
      id: 'post_6', domain: 'sop1_2', domainLabel: '1.2 Identifying Infrastructure',
      q: 'What tool checks whether a PC Power Supply Unit is delivering +12V, +5V, and +3.3V within ±5% tolerance?',
      options: ['Digital Multimeter', 'RJ45 Crimper', 'Compressed Air Duster', 'Thermal Paste Spatula'],
      answer: 0
    },
    {
      id: 'post_7', domain: 'sop1_3', domainLabel: '1.3 CSS Competency Scopes',
      q: 'Which CSS Core Competency covers maintaining, diagnosing, and repairing computer systems and networks?',
      options: ['COC 4', 'COC 1', 'COC 2', 'COC 3'],
      answer: 0
    },
    {
      id: 'post_8', domain: 'sop1_3', domainLabel: '1.3 CSS Competency Scopes',
      q: 'Reading a wiring pinout diagram and testing terminated UTP cables for continuity aligns with which CSS competency scope?',
      options: ['Common Competencies (Technical Diagrams & Circuit Testing)', 'Office Spreadsheet Formatting', '2D Character Animation', 'Audio Mixing'],
      answer: 0
    },
    {
      id: 'post_9', domain: 'sop1_3', domainLabel: '1.3 CSS Competency Scopes',
      q: 'In COC 3 (Set-Up Computer Servers), giving students read-only access while restricting deletion to teachers demonstrates what principle?',
      options: ['Principle of Least Privilege', 'Broadcast Storm', 'Electrostatic Discharge', 'Overvolting'],
      answer: 0
    },
    {
      id: 'post_10', domain: 'sop1_4', domainLabel: '1.4 Basic Configuring & Functionality',
      q: 'In a complete T568B cable (Pins 1–8), which pair occupies Pins 4 and 5 in the middle of the RJ45 connector?',
      options: ['Blue and White-Blue', 'Orange and White-Orange', 'Brown and White-Brown', 'Green and White-Green'],
      answer: 0
    },
    {
      id: 'post_11', domain: 'sop1_4', domainLabel: '1.4 Basic Configuring & Functionality',
      q: 'A workstation pings 127.0.0.1 and 192.168.10.1 fine, yet browsers fail to open domain names. What configuration needs fixing?',
      options: ['DNS Server IP address', 'CPU Socket Latch', 'Monitor Refresh Rate', 'Keyboard Layout'],
      answer: 0
    },
    {
      id: 'post_12', domain: 'sop1_4', domainLabel: '1.4 Basic Configuring & Functionality',
      q: 'After configuring an IP address on a workstation, which terminal command immediately verifies connectivity to the gateway 192.168.10.1?',
      options: ['ping 192.168.10.1', 'format C:', 'shutdown /s', 'del *.*'],
      answer: 0
    }
  ];

  var BADGES = [
    { id: 'first_quest', icon: '⚡', name: 'First Spark', desc: 'Complete your very first CSS Quest.' },
    { id: 'esd_guardian', icon: '🛡️', name: 'ESD Guardian', desc: 'Pass Hardware & ESD Assembly Lab safely.' },
    { id: 'silicon_squire', icon: '🖥️', name: 'Silicon Squire', desc: 'Clear all quests in COC 1 Hardware Citadel.' },
    { id: 't568b_artisan', icon: '🔌', name: 'T568B Artisan', desc: 'Crimp & test a valid RJ45 cable + Ping in Lab.' },
    { id: 'packet_paladin', icon: '🌐', name: 'Packet Paladin', desc: 'Clear all quests in COC 2 Network Nexus.' },
    { id: 'backup_keeper', icon: '💾', name: '3-2-1 Keeper', desc: 'Complete the Server & Backup Lab.' },
    { id: 'server_sentinel', icon: '🗄️', name: 'Server Sentinel', desc: 'Clear all quests in COC 3 Server Sanctum.' },
    { id: 'fault_hunter', icon: '🔧', name: 'Fault Hunter', desc: 'Pass the POST & Multimeter Diagnostic Lab.' },
    { id: 'systems_grandmaster', icon: '🏆', name: 'Systems Grandmaster', desc: 'Clear all quests in COC 4 Diagnostic Foundry.' },
    { id: 'field_scholar', icon: '📘', name: 'Field Scholar', desc: 'Master 4+ topics in the CSS Field Guide.' },
    { id: 'pre_test_taker', icon: '📝', name: 'Baseline Explorer', desc: 'Complete the CSS Pre-Test Diagnostic.' },
    { id: 'post_victor', icon: '📈', name: 'Growth Victor', desc: 'Complete both Pre-Test and Post-Test.' },
    { id: 'campus_scavenger', icon: '🎒', name: 'Campus Explorer', desc: 'Collect all 8 CSS Gear & Knowledge Cores across the 2D Campus RPG.' }
  ];

  var RESEARCH_DATA = {
    title: 'Development of a Web-Based Computer Systems Servicing (CSS) Adventure Learning Game Using Quest-Based Challenges to Enhance Students’ Technical Knowledge and Skills',
    researchers: ['Berlyn Mae Gonzales', 'Noel Venales', 'Dexer Kheile Alcantara'],
    school: 'Calamba Integrated School',
    sopList: [
      {
        num: 'SOP 1',
        title: 'Student Difficulties in Learning CSS',
        items: [
          '1.1 Understanding computer hardware components, network configuration, computer servers, and back-up procedures',
          '1.2 Identifying hardware, network, and server infrastructure',
          '1.3 Understanding the 3 scopes of Core & Common Competency of Computer Systems Servicing (CSS)',
          '1.4 Performing a mini actualization for basic configuring and its functionality'
        ],
        mappedFeature: 'Addressed via the Field Guide Atlas, COC 1–4 Quest Scenarios, and 4 Hands-On Mini-Actualization Labs.'
      },
      {
        num: 'SOP 2',
        title: 'Required Game Features & Functionalities',
        items: [
          '2.1 Quest-based challenges and missions',
          '2.2 Interactive learning activities',
          '2.3 Levels, points, and rewards system',
          '2.4 Learning materials and instructional content',
          '2.5 Progress tracking and feedback'
        ],
        mappedFeature: 'Built directly into Quest Arena, XP/Ranks/12 Badges/Hint Tokens, Field Guide, and Live Competency Tracker.'
      },
      {
        num: 'SOP 3',
        title: 'ISO/IEC 25010 Software Quality Evaluation',
        items: [
          'Functional Suitability, Performance Efficiency, Compatibility, Usability, Reliability, Security, and Maintainability'
        ],
        mappedFeature: 'Evaluated live in the Interactive ISO/IEC 25010 Evaluation Studio tab with weighted mean & radar chart.'
      },
      {
        num: 'SOP 4 & 5',
        title: 'Pre/Post Competency & Significant Difference',
        items: [
          '4. Level of students’ technical knowledge and skills in CSS before and after using the game',
          '5. Whether a significant difference exists before and after using the developed game'
        ],
        mappedFeature: 'Measured via parallel 12-item Pre-Test & Post-Test assessments mapped 1:1 to SOP 1.1–1.4.'
      }
    ],
    hypotheses: {
      h0: 'There is no significant difference in the students’ technical knowledge and skills in Computer Systems Servicing (CSS) before and after using the developed Web-Based CSS Adventure Learning Game.',
      h1: 'There is a significant difference in the students’ technical knowledge and skills in Computer Systems Servicing (CSS) before and after using the developed Web-Based CSS Adventure Learning Game.'
    },
    isoCriteria: [
      {
        id: 'functional_suitability',
        name: 'Functional Suitability',
        items: [
          { id: 'fs1', text: 'Covers essential CSS topics (hardware, cabling, servers, backups, COC 1–4) completely.' },
          { id: 'fs2', text: 'Quests, mini-actualizations, and pre/post scoring produce accurate feedback.' },
          { id: 'fs3', text: 'Game features appropriately support ICT learning objectives.' }
        ]
      },
      {
        id: 'performance_efficiency',
        name: 'Performance Efficiency',
        items: [
          { id: 'pe1', text: 'Pages, quests, and interactive lab canvases load and respond smoothly without lag.' },
          { id: 'pe2', text: 'Runs lightweight in standard classroom browsers without heavy hardware demand.' },
          { id: 'pe3', text: 'Feedback, XP updates, and charts compute instantaneously.' }
        ]
      },
      {
        id: 'compatibility',
        name: 'Compatibility',
        items: [
          { id: 'co1', text: 'Displays cleanly across desktop monitors, laptops, tablets, and mobile screens.' },
          { id: 'co2', text: 'Functions properly across modern web browsers (Chrome, Edge, Firefox) and offline/online opening.' },
          { id: 'co3', text: 'Supports printable reports and JSON progress export cleanly.' }
        ]
      },
      {
        id: 'usability',
        name: 'Usability',
        items: [
          { id: 'us1', text: 'Navigation between Quest Arena, Labs, Field Guide, and Assessment is intuitive.' },
          { id: 'us2', text: 'Visual design, dark/light classroom theme, and readable hints make learning engaging.' },
          { id: 'us3', text: 'Students can recover easily from wrong answers via hints and clear explanations.' }
        ]
      },
      {
        id: 'reliability',
        name: 'Reliability',
        items: [
          { id: 're1', text: 'Interactive labs and quests operate consistently without crashes or broken states.' },
          { id: 're2', text: 'Student progress, XP, and assessment scores persist reliably across page reloads.' },
          { id: 're3', text: 'Invalid user inputs (e.g., bad IPs or wrong cable order) are caught gracefully.' }
        ]
      },
      {
        id: 'security',
        name: 'Security',
        items: [
          { id: 'se1', text: 'Keeps student session data local and private without risky external tracking.' },
          { id: 'se2', text: 'Prevents accidental state loss via explicit profile reset controls.' },
          { id: 'se3', text: 'Teaches safe cybersecurity/OHS practices (ESD safety, least privilege, 3-2-1 backups).' }
        ]
      },
      {
        id: 'maintainability',
        name: 'Maintainability',
        items: [
          { id: 'ma1', text: 'Modular structure separates C++20 engine, Canvas RPG, labs, charts, storage, and UI cleanly.' },
          { id: 'ma2', text: 'Teachers/developers can easily add new quests, questions, or Field Guide entries.' },
          { id: 'ma3', text: 'Multi-language architecture (C++20 server + HTML5/CSS3/JS + SQL/CSV) supports offline & LAN deployment.' }
        ]
      }
    ]
  };

  global.CSSQuestData = {
    CHAPTERS: CHAPTERS,
    FIELD_GUIDE_COMPETENCY_SCOPES: FIELD_GUIDE_COMPETENCY_SCOPES,
    FIELD_GUIDE_ITEMS: FIELD_GUIDE_ITEMS,
    PRE_TEST_QUESTIONS: PRE_TEST_QUESTIONS,
    POST_TEST_QUESTIONS: POST_TEST_QUESTIONS,
    BADGES: BADGES,
    RESEARCH_DATA: RESEARCH_DATA
  };
})(window);
