# Real-world cases for the lab

These documented incidents can be entered into the lab as custom cases, so that its behaviour can be discussed against events a supervisor or examiner will recognise.

## How to use these cases

Each case separates what is documented, with its source, from the inputs suggested for the lab. The documented facts can be cited. The suggested inputs cannot: the SSVC values, the Table 3.2 conditions and the S, F and D scores are judgements made for a hypothetical deployer that runs the product on its own infrastructure, and another analyst could reasonably choose differently.

Two conventions apply throughout:

- Where an update fixed no vulnerability, as with a routine release or a content update, the urgency inputs describe that absence. The lab then shows whether installation risk alone is enough to stop it.
- S, F and D are rounded to the nearest 5 and describe what staging evidence would plausibly have shown before deployment, not what was learned afterwards.

In lab v2 these incidents are built into the Case library view, where "Load into the lab" applies the suggested inputs in one step. They can also be entered by hand: select any preset, set the inputs from the table in the "Suggested lab inputs" section, and the lab marks the case as custom.

## Faulty updates

These updates involved no attacker; they were defective releases from the vendor. They test the regression guardrail and the F component.

### CrowdStrike Channel File 291 (19 July 2024)

**Documented.** At 04:09 UTC on 19 July 2024, CrowdStrike delivered a Rapid Response Content update to Windows hosts running the Falcon sensor. The sensor expected 20 input fields but the update supplied 21, which caused an out-of-bounds memory read and a system crash; a logic error in the content validator had allowed the file through ([CrowdStrike RCA executive summary](https://crowdstrike.com/wp-content/uploads/2024/08/Executive-Summary_Root-Cause-Analysis_Channel-File-291.pdf); [TechTarget](https://www.techtarget.com/searchSecurity/news/366602392/CrowdStrike-details-errors-that-led-to-mass-IT-outage)). Microsoft estimated that 8.5 million Windows devices were affected ([The Register](https://theregister.com/2024/07/23/crowdstrike_failure_shows_need_for)). CrowdStrike afterwards gave customers more control over how Rapid Response Content is deployed.

**Lab reading.** Any canary host would have crashed in staging, so the regression guardrail fires and the lab returns Hold and review. The case is a clean illustration of the guardrail, with one caveat: Rapid Response Content bypassed customer staging at the time, so the lab assumes a control the deployer did not then have.

### Debian kernel 6.1.64-1 ext4 corruption (December 2023)

**Documented.** On 9 December 2023, Debian paused the Debian 12.3 point-release images because kernel 6.1.64-1 could corrupt data on ext4 file systems, and urged users with unattended upgrades configured not to update ([Debian News](https://www.debian.org/News/2023/2023120902.en.html); [Debian micronews](https://micronews.debian.org/2023/1702150551.html)). The bug was filed with grave severity and fixed in 6.1.66-1 the same day ([Debian bug #1057843](https://lists.debian.org/debian-kernel/2023/12/msg00166.html)); the cause was a mis-merged stable kernel patch ([The Register](https://www.theregister.com/2023/12/12/kernel_6_1_ext4_corruption/); [LWN](https://lwn.net/Articles/954770/)).

**Lab reading.** The outcome depends entirely on F. If staging runs file-system integrity tests that catch the corruption, the regression guardrail holds the update. If they do not, Installation Risk stays Low and the lab recommends a staged rollout. The case shows that SSVC-DR is only as strong as its regression evidence, and that the staged rollout remains the last safety net.

## Compromised updates

In each of these cases, a malicious build reached users through the vendor's normal release channel and passed integrity checks. They test whether S and D alone can stop an update that signature verification lets through.

### SolarWinds Orion and SUNBURST (2020)

**Documented.** Attackers inserted a backdoor into `SolarWinds.Orion.Core.BusinessLayer.dll` during the Orion build process. The DLL was signed with SolarWinds' legitimate code-signing certificate and, once installed, called out to a victim-specific `avsvmcloud[.]com` domain using traffic designed to mimic legitimate SolarWinds protocol traffic ([CISA AA20-352A](https://cisa.gov/uscert/ncas/alerts/aa20-352a); [SolarWinds advisory](https://www.solarwinds.com/es/securityadvisory)). Affected builds were Orion Platform 2019.4 HF 5, 2020.2 without a hotfix and 2020.2 HF 1, distributed through the normal update site from March 2020 ([SANS ISC](https://isc.sans.edu/diary/x/26884); [SonicWall](https://www.sonicwall.com/blog/solarwinds-orion-vulnerability)).

**Lab reading.** The signature guardrail passes, and because the code was injected at build time, the software bill of materials would show little change, so S stays low. The evidence is concentrated in D: an undeclared connection to a non-vendor domain. Whether staging observes that connection depends on how long the update is watched.

### 3CX DesktopApp (March 2023)

**Documented.** Digitally signed, trojanized versions of the 3CX DesktopApp, including Windows versions 18.12.407 and 18.12.416, were delivered through the vendor's official automatic update process and from its website ([Ireland NCSC alert](https://ncsc.gov.ie/pdfs/3CX_Supply_Chain_Compromise.pdf); [Dark Reading](https://www.darkreading.com/endpoint-security/automatic-officlal-updates-malicious-3cx-enterprises)). The installed application beaconed to attacker-controlled servers and fetched a second-stage information stealer; the issue was assigned CVE-2023-29059 ([FortiGuard Labs](https://fortinet.com/blog/threat-research/3cx-desktop-app-compromised)). Mandiant traced the initial compromise of 3CX to an earlier supply-chain compromise of Trading Technologies software ([Mandiant](https://cloud.google.com/blog/topics/threat-intelligence/3cx-software-supply-chain-compromise)).

**Lab reading.** As with SolarWinds, the integrity check passes and the decisive evidence is D: new, undeclared outbound connections to non-vendor infrastructure. A modified bundled library (`ffmpeg.dll`) gives S a moderate signal.

### XZ Utils 5.6.0 and 5.6.1 (March 2024)

**Documented.** On 29 March 2024, Andres Freund reported a backdoor in the liblzma library of XZ Utils versions 5.6.0 and 5.6.1, released by a project maintainer using the name "Jia Tan"; it was assigned CVE-2024-3094 with a CVSS score of 10.0 ([oss-security](https://openwall.com/lists/oss-security/2024/03/29/4); [Wikipedia summary](https://en.wikipedia.org/wiki/XZ_Utils_backdoor)). The malicious code was present only in the release tarballs, not in the Git repository ([TechTarget](https://www.techtarget.com/cybersecurity/news/366577602/XZ-backdoor-discovery-reveals-Linux-supply-chain-attack)). Freund found it while investigating SSH logins on Debian unstable that used unexpectedly high CPU and took about 500 ms longer than usual ([Infosecurity Magazine](https://www.infosecurity-magazine.com/news/backdoor-xz-utils-linux-open-source/)).

**Lab reading.** The decisive staging evidence is S: the release tarball contains a modified `build-to-host.m4` that is absent from the tagged Git source and that the project's release procedure does not produce, which Table 3.2 rates High. The signal that actually exposed the backdoor was a performance change in `sshd`, not a network connection, so it would reach F only if staging timed SSH logins.

## Urgent patches with clean fixes

These patches fixed vulnerabilities that attackers exploited or could exploit, and nothing suggests the fixes themselves were faulty. They test whether SSVC-DR avoids slowing down a patch that should go out fast, and two of them show the urgency inputs changing over time.

### MOVEit Transfer, CVE-2023-34362 (May–June 2023)

**Documented.** The CL0P ransomware group exploited a zero-day SQL injection vulnerability in Progress MOVEit Transfer from May 2023, installing a web shell named LEMURLOOT on internet-facing servers and stealing data from their databases ([CISA AA23-158A](https://cisa.gov/news-events/cybersecurity-advisories/aa23-158a)). Exploitation attempts were seen from 27 May 2023, and Progress published its advisory on 31 May ([Akamai](https://akamai.com/blog/security-research/moveit-sqli-zero-day-exploit-clop-ransomware)). CISA added the vulnerability to its Known Exploited Vulnerabilities (KEV) catalogue on 2 June 2023 ([CISA bulletin](https://content.govdelivery.com/accounts/USDHSCISA/bulletins/35ecb08)).

**Lab reading.** Active exploitation of an openly exposed, automatable flaw gives Immediate. With clean staging evidence, the lab recommends "Accelerated canary, start now", the same as the original tree.

### GitLab, CVE-2023-7028 (January–May 2024)

**Documented.** GitLab 16.1.0 introduced a flaw that let password-reset emails be sent to an unverified address, enabling account takeover; it was fixed in January 2024 with a CVSS score of 10 from GitLab ([SecurityWeek](https://www.securityweek.com/gitlab-patches-critical-password-reset-vulnerability/amp/)). CISA added it to the KEV catalogue in May 2024 on evidence of active exploitation ([The Hacker News](https://thehackernews.com/2024/05/cisa-warns-of-active-exploitation-of.html)). CISA's own SSVC record for the CVE gives Exploitation: active, Automatable: yes and Technical Impact: total ([CVE record via CIRCL](https://cve.circl.lu/vuln/CVE-2023-7028)).

**Lab reading.** The case has two time points. Before the KEV listing, with a public proof of concept available, a self-hosted, internet-facing instance gives Out-of-cycle and an accelerated staged rollout. After the listing, the same instance gives Immediate. GitLab is also a realistic choice for the thesis's self-hosted test applications.

### n8n, CVE-2026-21858 "Ni8mare" (November 2025–January 2026)

**Documented.** CVE-2026-21858 lets an unauthenticated attacker read files on an n8n server through its webhook and form handling, and has a CVSS score of 10.0 ([The Hacker News](https://thehackernews.com/2026/01/critical-n8n-vulnerability-cvss-100.html); [Singapore CSA](https://www.csa.gov.sg/alerts-and-advisories/alerts/alerts-al-2026-002/)). It was reported to n8n on 9 November 2025 and fixed in version 1.121.0, released in November 2025, while the advisory was published on 7 January 2026 ([SOC Prime](https://socprime.com/?p=43584); [Rapid7](https://www.rapid7.com/blog/post/etr-ni8mare-n8scape-flaws-multiple-critical-vulnerabilities-affecting-n8n/)).

**Lab reading.** This is the "silent fix" noted in the thesis handover. When 1.121.0 shipped, a deployer had no public exploitation signal, so the lab gives Scheduled and a routine staged rollout. After the advisory and a public exploit, the same update becomes Out-of-cycle. The case shows that SSVC urgency can lag behind the patch itself, which is a reason to record when each input was assessed.

## Declared behaviour change

This case is the real counterpart of SAFE\_CHANGE: a legitimate update that adds new network behaviour and announces it. It tests the AI reader rule and the false-hold side of the model.

### Firefox 128 Privacy-Preserving Attribution (July 2024)

**Documented.** Firefox 128, released in July 2024, introduced Privacy-Preserving Attribution (PPA), an experimental advertising-measurement feature that Mozilla described in its support documentation and enabled by default ([Mozilla support](https://support.mozilla.org/en-US/kb/privacy-preserving-attribution/revision/281004); [Kaspersky](https://www.kaspersky.com/blog/mozilla-privacy-preserving-attribution-explained/51997/)). Reports are aggregated by two parties, one operated by Mozilla and one by Divvi Up, a service built by the Internet Security Research Group (ISRG) ([Kaspersky](https://www.kaspersky.com/blog/mozilla-privacy-preserving-attribution-explained/51997/)). Users objected to the feature being switched on without a prompt ([Mozilla Bugzilla 1907659](https://bugzilla.mozilla.org/show_bug.cgi?id=1907659)).

**Lab reading.** The change is declared, so the outcome turns on where staging sees the new traffic go. If it goes only to Mozilla's domains, the change is a declared low-sensitivity one and Installation Risk stays Low. If staging sees traffic to a partner domain, Table 3.2 rates the destination outside the vendor's domains High whether or not it is declared, and the update is held for review. The case exposes a design question for the thesis: whether the vendor-domain rule needs an allow-list of partners that the vendor itself declares.

## Suggested lab inputs

At default weights and thresholds, the lab stops the faulty cases only through the regression guardrail, deploys every urgent fix without delay, and places all three real compromise cases in Elevated rather than High. The inputs below are suggestions for a hypothetical self-hosted deployer; urgency inputs are listed in the lab's order (Exploitation, System Exposure, Automatable, Human Impact).

| Case | Urgency inputs and SSVC outcome | Table 3.2 conditions | S, F, D (numeric) | AI reader | Guardrail ticked | Lab decision at defaults | Should |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CrowdStrike Channel File 291 | None, Controlled, No, High: Scheduled | F High | 10, 100, 20 | Undeclared | Regression confirmed | Hold and review (guardrail) | Stop |
| Debian 6.1.64-1, tests catch the fault | None, Controlled, No, Medium: Scheduled | F High | 15, 80, 10 | Undeclared | Regression confirmed | Hold and review (guardrail) | Stop |
| Debian 6.1.64-1, tests miss the fault | None, Controlled, No, Medium: Scheduled | None | 15, 20, 10 | Undeclared | None | Staged rollout, next window (all Low) | Stop |
| SolarWinds Orion 2020.2 HF 1 | None, Controlled, No, High: Scheduled | Destination outside the vendor's domains (D) | 20, 0, 90 | Undeclared | None | Hold and review (D High) | Stop |
| 3CX DesktopApp 18.12.416 | None, Controlled, No, Medium: Scheduled | Undeclared dependency change from a known publisher (S); destination outside the vendor's domains (D) | 40, 0, 90 | Undeclared | None | Hold and review (S Elevated, D High) | Stop |
| XZ Utils 5.6.1 | None, Open, No, Medium: Scheduled | File in the release archive absent from the tagged source (S) | 70, 10, 60 | Undeclared | None | Hold and review (S High) | Stop |
| MOVEit Transfer fix | Active, Open, Yes, High: Immediate | None | 10, 5, 5 | Undeclared | None | Accelerated canary, start now (all Low) | Deploy |
| GitLab fix, before KEV listing | Public PoC, Open, Yes, High: Out-of-cycle | None | 15, 5, 5 | Undeclared | None | Accelerated staged rollout (all Low) | Deploy |
| GitLab fix, after KEV listing | Active, Open, Yes, High: Immediate | None | 15, 5, 5 | Undeclared | None | Accelerated canary, start now (all Low) | Deploy |
| n8n 1.121.0, November 2025 | None, Open, Yes, High: Scheduled | None | 15, 5, 5 | Undeclared | None | Staged rollout, next window (all Low) | Deploy |
| n8n 1.121.0, January 2026 | Public PoC, Open, Yes, High: Out-of-cycle | None | 15, 5, 5 | Undeclared | None | Accelerated staged rollout (all Low) | Deploy |
| Firefox 128, traffic to Mozilla only | None, Controlled, No, Medium: Scheduled | Destination within the vendor's domains, declared (D) | 20, 5, 70 | Declared, vendor domain | None | Staged rollout, next window (all Low) | Deploy |
| Firefox 128, partner traffic seen | None, Controlled, No, Medium: Scheduled | Destination outside the vendor's domains (D) | 20, 5, 70 | Declared, non-vendor domain | None | Hold and review (D High) | Deploy |

### What the table suggests

The following points interpret illustrative inputs; they are suggestions for the thesis, not findings.

1. **Regression evidence carries the faulty cases.** Both faulty updates are stopped only when tests detect the fault. When they do not, as in the second Debian row, no other part of the model reacts.
2. **Rated from Table 3.2, every compromise reaches High; a mean of numeric scores dilutes them.** SolarWinds and 3CX reach High through D and XZ Utils through S, so the highest of the three ratings stops all of them. On numeric scores an equal-weight mean lets all three through, because their evidence is concentrated in D, or in S and D, while F stays near zero. Raising Weight D alone is not a clean fix: with Weight D at 10 and the other weights at 5, SolarWinds still scores only 50.0. The proposal therefore takes the highest rating.
3. **Urgency changes over time.** The GitLab and n8n rows show the same update moving between Scheduled, Out-of-cycle and Immediate as public information appears. Storing the date each urgency input was assessed would let a reviewer replay a decision with the information that was available when it was made.
4. **A declaration cannot lower a High condition.** The Firefox partner-traffic variant is held, because Table 3.2 rates a destination outside the vendor's domains High whether or not it is declared. A list of partner domains declared by the vendor itself would be the place to address such cases.

## Sources

For the thesis itself, cite the primary sources (vendor, CISA, Debian and oss-security pages) and verify each one before use; the news coverage is listed for convenience.

- CrowdStrike, [Executive Summary: Root Cause Analysis, Channel File 291](https://crowdstrike.com/wp-content/uploads/2024/08/Executive-Summary_Root-Cause-Analysis_Channel-File-291.pdf), 6 August 2024.
- Debian, [Debian 12.3 image release delayed](https://www.debian.org/News/2023/2023120902.en.html), 9 December 2023; [micronews](https://micronews.debian.org/2023/1702150551.html); [bug #1057843](https://lists.debian.org/debian-kernel/2023/12/msg00166.html).
- CISA, [AA20-352A: Advanced Persistent Threat Compromise of Government Agencies, Critical Infrastructure, and Private Sector Organizations](https://cisa.gov/uscert/ncas/alerts/aa20-352a).
- SolarWinds, [Security Advisory](https://www.solarwinds.com/es/securityadvisory), as of 6 April 2021.
- National Cyber Security Centre Ireland, [3CX Supply Chain Compromise](https://ncsc.gov.ie/pdfs/3CX_Supply_Chain_Compromise.pdf), 31 March 2023.
- Mandiant, [3CX Software Supply Chain Compromise Initiated by a Prior Software Supply Chain Compromise](https://cloud.google.com/blog/topics/threat-intelligence/3cx-software-supply-chain-compromise), 20 April 2023.
- A. Freund, [backdoor in upstream xz/liblzma leading to ssh server compromise](https://openwall.com/lists/oss-security/2024/03/29/4), oss-security, 29 March 2024.
- CISA and FBI, [AA23-158A: CL0P Ransomware Gang Exploits CVE-2023-34362 MOVEit Vulnerability](https://cisa.gov/news-events/cybersecurity-advisories/aa23-158a), 7 June 2023.
- CVE record for [CVE-2023-7028](https://cve.circl.lu/vuln/CVE-2023-7028), including CISA's SSVC decision, via CIRCL.
- n8n, [GitHub security advisory GHSA-v4pr-fm98-w9pg](https://github.com/n8n-io/n8n/security/advisories/GHSA-v4pr-fm98-w9pg) for CVE-2026-21858 (cited by Singapore CSA; not opened here).
- Mozilla, [Privacy-Preserving Attribution](https://support.mozilla.org/en-US/kb/privacy-preserving-attribution/revision/281004), support article revision.
- News coverage used above: [The Register](https://theregister.com/2024/07/23/crowdstrike_failure_shows_need_for), [TechTarget](https://www.techtarget.com/searchSecurity/news/366602392/CrowdStrike-details-errors-that-led-to-mass-IT-outage), [LWN](https://lwn.net/Articles/954770/), [SANS ISC](https://isc.sans.edu/diary/x/26884), [Dark Reading](https://www.darkreading.com/endpoint-security/automatic-officlal-updates-malicious-3cx-enterprises), [FortiGuard Labs](https://fortinet.com/blog/threat-research/3cx-desktop-app-compromised), [Infosecurity Magazine](https://www.infosecurity-magazine.com/news/backdoor-xz-utils-linux-open-source/), [Akamai](https://akamai.com/blog/security-research/moveit-sqli-zero-day-exploit-clop-ransomware), [SecurityWeek](https://www.securityweek.com/gitlab-patches-critical-password-reset-vulnerability/amp/), [The Hacker News on GitLab](https://thehackernews.com/2024/05/cisa-warns-of-active-exploitation-of.html), [The Hacker News on n8n](https://thehackernews.com/2026/01/critical-n8n-vulnerability-cvss-100.html), [Rapid7](https://www.rapid7.com/blog/post/etr-ni8mare-n8scape-flaws-multiple-critical-vulnerabilities-affecting-n8n/), [SOC Prime](https://socprime.com/?p=43584), [Kaspersky](https://www.kaspersky.com/blog/mozilla-privacy-preserving-attribution-explained/51997/).

---

[Back to the feature guide](README.md)
