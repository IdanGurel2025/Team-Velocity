import { Dream } from '../types';
import { parseCSV } from '../utils/csvParser';

const CSV_DATA = `How will we achieve this outcome?,"Why are we doing this?
What is the outcome for NI?",How much of the business ($) does this affect?,What is the quality of work here today?,What will be the quality level of this work in new state?,How much time does this take today?,How much time will this work take in new state?,Velocity (Current state),Expected Velocity (New state),Improvement (New state),Who is the user that benefits?,What steps do we need to take?,Owner,What do we deliver?,,How important is the work this benefits??,How much insight and context are required?,,Quarterly Planning,,,,
Dream Result,Objective,Scale (1-4),Quality Actual (1-4),Quality New (1-4),Time Current (1-4),Time New (1-4),,,,User,Q Ideas,PM,Promise,Teams,Impact,Insight,Notes,Q1,Q2,Q3,Q4,
Analysts own SemL definitions and validated queries to power self-serve analytics through agents,Analysts give their stakeholders fast & accurate self-service with shared context,3,1,3,3,2,1,4.5,4.5,Analyst,Semantic Layer expansion placeholder,Guy,Boost Decision Making ,"Data, Analytics",8,7,SemL Enabled,FALSE,FALSE,FALSE,FALSE,
Auto Campaign Targeting (ACT) enables analysts to set optimal targets easily and automates targeting in low-touch accounts,Marketing analysts can manage more scale (VMM) and spend less time optimizing targets,4,2,3,3,1,2.67,9.0,3.375,PPC,ACT - UI Controls,Guy,Boost Decision Making ,"Data, Data Science",5,8,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,ACT - Reasoning (Decision Support),Guy,Boost Decision Making ,Data Science,7,7,SemL Enabled,FALSE,TRUE,FALSE,FALSE,
,,,,,,,,,,PPC,ACT - Orchestration (Full Auto),Guy,Faster Execution,"Data, Data Science",7,3,SemL Enabled,FALSE,FALSE,TRUE,FALSE,
BizDevs rely on AutoPLI to manage consistent budget spend without manually modifying PLIs,Partner budget spend is spread evenly over month without manual work by business users,4,3,4,3,1,4,12.0,3,Business,Budget Automation - Funnel,Guy,Faster Execution,"Data, Data Science",8,3,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,Business,Budget Automation - Charts,Guy,Faster Execution,"Data, Data Science",9,5,,FALSE,TRUE,FALSE,FALSE,
AutoPLI calculations are used to identify potential opportunities and minimize losses associated with sub-optimal partner ordering across PLIs,PLIs optimized to achieve higher EPV,3,2,3,2,1,3,9.0,3,Business,Smart EPC Alerting,Guy,Boost Decision Making ,Data Science,8,8,,FALSE,FALSE,TRUE,FALSE,
AutoPLI update enables BizDev to simulate required deal to achieve certain performance targets for partner or the potential uplift given deal change,BizDevs negotiate better deals using higher accuracy projections,3,2,4,2,2,3,6.0,2,Business,Deal Performance Simulator,Guy,Boost Decision Making ,Data Science,,,,FALSE,TRUE,FALSE,FALSE,
BizDevs and ProductOps use PartnerPortal for all partner-related questions and ensure correct configurations,Better partner relationship health through higher visibility,3,2,3,2,2,3,4.5,1.5,Business,PartnerPortal UI,Guy,Boost Decision Making ,"Data, Analytics",6,9,SemL Enabled,FALSE,FALSE,TRUE,FALSE,
Product Catalog data foundation supports easier input & querying of product data across sufraces,"Less manual time configuring product data and increased value-to-visitors (smart filters, quick-compare, etc.)",3,2,4,3,1,2,12.0,6,ProductOps,Product Data Model,Guy,Faster Execution,"Data, Platform",9,4,,TRUE,FALSE,FALSE,FALSE,
Product Catalog represents business requirements at partner / product level (audiences and partner requirements instead of rules),,3,1,4,4,2,0.75,6.0,8,ProductOps,Business Restrictions Data Model,Guy,Faster Execution,,,,,FALSE,TRUE,FALSE,FALSE,
AI agents access Product Catalog to give users accurate product details and tailored recommendations,Agentic experiences give users high-value product details,2,1,3,1,1,1,9.0,9,Agent,Product Context Agent Integration,Guy,Faster Execution,Data,7,3,,FALSE,TRUE,FALSE,FALSE,
"NI uses Bing ""Feed Ads"" to acquire traffic with lower CPC with accurate reporting",New campaign types across Bing acquire high-intent traffic at low cost,1,1,2,1,1,1,6.0,6,PPC,"""Feed Ad"" Placeholder (Credit Cards)",Guy,Faster Execution,Data,8,3,,TRUE,FALSE,FALSE,FALSE,
Agentic Funnel capture users information in structured schemas based on vertical requirements,"Identify, capture and save valuable user information from agentic experiences.",2,1,3,1,1,2,9.0,4.5,PPC,"Resolving Chat User ""Profile Fields""",Guy,Boost Decision Making ,Data,6,1,,FALSE,TRUE,FALSE,FALSE,
"GC uses new Growth Database (GDB) that centralizes their operational (Jira) and creative performance (FB, YT, TT) data for consumption through Genie UI",GC scales to more verticals and channels with robust data foundation,1,1,3,3,2,0.333,4.5,13.5,Growth,Building new Genie database,Guy,Boost Decision Making ,"Data, Analytics",9,2,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,Growth,Growth Semantic view,Guy,Boost Decision Making ,"Data, Analytics",7,4,SemL Enabled,FALSE,FALSE,TRUE,FALSE,
GC optimizes assets with automations and agents that access performance data through semantic foundation,,2,1,2,2,1,1,6.0,6,Growth,Automating Creative Reports,Guy,Faster Execution,"Data, Analytics",6,4,SemL Enabled,FALSE,FALSE,FALSE,TRUE,
,,,,,,,,,,Growth,Enhancing Creative Optimization,Guy,Faster Execution,"Data, Analytics",7,6,SemL Enabled,FALSE,FALSE,FALSE,TRUE,
"Users get accurate answers through natural language querying (NLQ) powered Funnelyst agent
",xFunnel users make more data-informed decisions in less time,2,1,3,3,1,0.667,9.0,13.5,"ProductOps, Business, Analyst",Funnelyst V1 Semantic Model,Guy,Boost Decision Making ,"Data, Analytics",8,6,SemL Enabled,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,"ProductOps, Business, Analyst",Funnelyst V1 Agent,Guy,Boost Decision Making ,"Data, Analytics",9,7,SemL Enabled,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,"ProductOps, Business, Analyst",Funnelyst V1 Proxy Value analysis,Guy,Boost Decision Making ,"Data, Analytics, Data Science",6,2,SemL Enabled,TRUE,FALSE,FALSE,FALSE,
"Media users leverage data science model to identify groups of similar high-performing visitor based on their profile values (""proxy value"")",High-value visitors automatically identified based on their profile values,2,1,3,2,1,1,9.0,9,"Analyst, Growth",Facebook proxy value placeholder,Guy,Boost Decision Making ,"Data, Analytics, Data Science",6,1,SemL Enabled,TRUE,FALSE,FALSE,FALSE,
Default Content Generation uses AIO and other signals to automatically generate high-quality below-the-chart (BTC) content,Publication of optimized content assets is higher quality and easier,2,2,3,3,2,1.333333333,4.5,3.375,Content,BTC Optimizer,Guy,Faster Execution,Platform,6,4,,FALSE,FALSE,FALSE,TRUE,
"New content is automatically linked-to by existing pages with dynamic ""Related Articles"" component",,2,1,2,3,1,0.6666666667,6.0,9,Content,Semantic Labels,Guy,Faster Execution,Platform,8,3,,FALSE,FALSE,FALSE,TRUE,
"Landing pages are organized by intent in sturctures optimized for New Search (e.g. ""tree branches""; Segment - Niche - FAQ)",,4,2,3,3,2,2.666666667,4.5,1.6875,Content,Intent Page Organization,Guy,Faster Execution,Platform,9,8,,FALSE,FALSE,FALSE,TRUE,
"AI Max Operations, data reliability",Support adoption of AI Max campaigns for enhanced marketing execution,2,2,3,1,1,4,9.0,2.25,PPC,AI Max Performance placeholder,Guy / Yuval,Boost Decision Making ,Data,,,,TRUE,FALSE,FALSE,FALSE,
Preformance anyalzer,Enable root cause identification & actionable insights through end-to-end performance analysis,4,2,4,4,2,2,6.0,3,"PPC, Growth",UI improvements,Yuval,Boost Decision Making ,Data,,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,Growth,Add funnels data ,Yuval,Boost Decision Making ,Data,,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,Growth,Add funnels data - facebook,Yuval,Boost Decision Making ,Data,,,,FALSE,TRUE,FALSE,FALSE,
,,,,,,,,,,PPC,Semantic layer of enrichment data ,Guy,Boost Decision Making ,Data,,,SemL Enabled,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,"PPC, Growth",Eliminate main drivers of change,Yuval,Boost Decision Making ,Data,,,,FALSE,FALSE,TRUE,FALSE,
,,,,,,,,,,"PPC, Growth",Incorporate Enrichment data,Yuval,Boost Decision Making ,Data,,,,FALSE,TRUE,FALSE,FALSE,
,,,,,,,,,,"PPC, Growth",Improvements round to enhance accuracy,Yuval,Boost Decision Making ,Data,,,,FALSE,TRUE,FALSE,FALSE,
,,,,,,,,,,"PPC, Growth",Include actionable insights in the analysis,Yuval,Boost Decision Making ,Data,,,,FALSE,FALSE,TRUE,FALSE,
"Competition Portal - a single place to analyze competitive trends, better understand the market, and drive actionable insights",Reduces time spent on manual analysis and monitoring while providing real-time visibility mainly for low touch verticals   ,4,2,3,3,2,2.666666667,4.5,1.6875,PPC,Competition dashboard,Yuval,Faster Execution,Data,,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,Alerts for competition shifts and trends,Yuval,Boost Decision Making ,Data,,,,FALSE,FALSE,FALSE,TRUE,
,,,,,,,,,,PPC,Include competition insights in automations,Yuval,Boost Decision Making ,,,,,FALSE,FALSE,FALSE,TRUE,
Efficient and scalable campaign management using PPC automation,,3,1,2,4,3,0.75,2.0,2.666666667,PPC,"Dashboard that incudes automation mode, successful publishes and failures, financial impact, overall adoption",Yuval / Moran,Faster Execution,Data,,,,FALSE,FALSE,TRUE,FALSE,
All existing automations are fully supported and available for Bing,Enable scalable and efficient expansion in Bing ,3,2,2,4,2,1.5,3.0,2,PPC,Expand RSA automation into bing ,Yuval,Faster Execution,Data,,,To decide on 1,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,Expand ST automation into bing (include as an input keywords from Google),Yuval,Faster Execution,"Data, Data Science",,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,Expand KW correction automation into bing,Yuval,Faster Execution,"Data, Data Science",,,,FALSE,FALSE,TRUE,FALSE,
,,,,,,,,,,PPC,Image optimizer to support Bing ,Yuval/Incze/Guy,Faster Execution,Data,,,,TRUE,FALSE,FALSE,FALSE,
Clear audience data visualization with simplified management,,1,1,2,2,2,0.5,3.0,6,Growth,"For Audiance campigans, pull data of Audiance name , Audiance category ",Yuval,Boost Decision Making ,Data,,,,FALSE,TRUE,FALSE,FALSE,
,,,,,,,,,,"PPC, Growth",Audiences and Pmax campaigns in Bing using GA4 audiences,Yuval / Moran,Faster Execution,,,,,FALSE,TRUE,FALSE,FALSE,
Efficient and scalable campaign management through automated campaign structure workflows.,"Enable campaign managers to focus on strategic decision-making rather than routine tasks, especially in low-touch verticals.",3,2,3,3,2,2,4.5,2.25,PPC,KW correction - duplicate - Phase 2 (Auto Apply mode & improvements) ,Yuval,Faster Execution,"Data, Data Science",,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,KW correction misplaced - Phase 2 (Auto Apply mode & improvements) ,Yuval,Faster Execution,"Data, Data Science",,,,FALSE,TRUE,FALSE,FALSE,
,,,,,,,,,,PPC,KW correction inactive - Phase 2 (Auto Apply mode & improvements) ,Yuval,Faster Execution,"Data, Data Science",,,,FALSE,FALSE,TRUE,FALSE,
,,,,,,,,,,PPC,Campaigns quality mapping,Yuval,Faster Execution,"Data, Data Science",,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,ST - use campigans quality mapping (Auto apply / semi),Yuval,Faster Execution,"Data, Data Science",,,,FALSE,FALSE,FALSE,TRUE,
,,,,,,,,,,PPC,Search term - Improve DS suggestions by learing from feedback  ,Yuval,Faster Execution,"Data, Data Science",,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,Account Health - additional alerts and expand to actual make changes,Yuval / Moran /  David,Faster Execution,Data,,,,FALSE,FALSE,TRUE,FALSE,
Efficient and scalable campaign management through automated ad generation and optimization.,Reduce campaign managers manual work in managing creative assets by implementing a fully automated creative workflow.,4,2,3,2,2,4,4.5,1.125,PPC,Prompt selection per account,Yuval,Faster Execution,Data,,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,Supprot assets generation for non english ads,Yuval,Faster Execution,Data,,,,FALSE,FALSE,TRUE,FALSE,
,,,,,,,,,,PPC,Optimize best performing assets from all ads within the nihce,Yuval,Faster Execution,Data,,,,FALSE,FALSE,TRUE,FALSE,
,,,,,,,,,,PPC,Support assets generation for more than 1 AG per niche,Yuval,Faster Execution,Data,,,,FALSE,FALSE,FALSE,TRUE,
,,,,,,,,,,PPC,Support niche name changes,Yuval,Faster Execution,"Data, Data Science",,,,FALSE,FALSE,FALSE,TRUE,
,,,,,,,,,,PPC,Handle new AGs niches visibility and allow edits,Yuval,Faster Execution,"Data, Data Science",,,,TRUE,FALSE,FALSE,FALSE,
"All data points are uploaded into a single conversion action, ensuring high data quality and allowing clear measurement of uplift.",Provide comprehensive conversion reporting to improve auto-bidding strategies and strengthen campaign managers’ decision-making,3,3,4,1,1,9,12.0,1.333333333,"PPC, Growth","* Adjust conversions uploads with Braid behavior
* Merge P and PW conversions
* Upload both GCLID and Braid when available.
* add partners' emails to Google uploads
* data manager feedback",Yuval,Boost Decision Making ,Data,,,,TRUE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,Rollout Data manger across all accounts,Yuval,Boost Decision Making ,,,,,FALSE,FALSE,FALSE,FALSE,
,,,,,,,,,,PPC,Implement GTG in Tealium ,Yuval,Boost Decision Making ,"Data, Data Soultions",,,,FALSE,FALSE,FALSE,FALSE,
Team leads maintain complete observability over daily DataOps activities,Real-time issue visibility enables early resolution and more efficient team workflows,2,1,2,3,2,0.7,3.0,4.5,ProductOps,Managerial Overview Board,David,Faster Execution,,,,,,FALSE,FALSE,FALSE,FALSE
"DataOps owns the end-to-end setup, operation, and maintenance of partner data streams 
independently, without reliance on external teams.",Reduce 80% of data automation tickets for new/exited partner data mappings.,3,1,3,3,1,1.0,9.0,9,ProductOps,"Phase 1: Map Confluence data to structured table
Phase 2: UI to configure fields + auto-ticket creation
Phase 3: Fully automated staging-to-production",David,Faster Execution,,,,,,FALSE,FALSE,FALSE,FALSE
"A self-service ecosystem where DataOps, PPC & BizDevs use built-in or personalized agents to independently manage insights and operations without engineering support.",Deflect 50% of routine ad-hoc queries via AI/NLQ without analyst involvement.,3,2,3,4,3,1.5,3.0,2,ProductOps,Data Self-Service Support,David,Boost Decision Making ,,,,,,FALSE,FALSE,FALSE,FALSE
"Automated, configuration-based workflows replace manual-based processes. [dataops] ",Auto-resolve 70% of routine incidents without human intervention.,4,2,3,4,2,2.0,4.5,2.25,ProductOps,"Phase 1: Detect → Propose → DataOps action 
Phase 2: Full automated approach",David,Tasks Automated,,,,,,FALSE,FALSE,FALSE,FALSE
"AI agent handles data entry from partner emails,conversations and agreements ","Data remains up to date with fewer errors, enabling teams to focus on what matters most.",3,1,3,2,1,1.5,9.0,6,ProductOps,Salesforce Data Entry,David,Tasks Automated,,,,,,FALSE,FALSE,FALSE,FALSE
"Build trust in anomaly detection across PPC and DataOps, enabling a low-touch operating model 
and reduce time spent on manual issue detection.",Increase block of invalid data automatically before it impacts campaign spend.,4,2,4,3,2,2.7,6.0,2.25,ProductOps,"Phase 1: Low-touch alerts in anomaly tool
Phase 2: AI agent to reduce false positives 
Phase 3: Shift left to pre-postback upload",David,Boost Decision Making ,,,,,,FALSE,FALSE,FALSE,FALSE
"full monitoring coverage across all events, with high trust, minimal manual effort, and no blind spots.",Reduce false-positive alerts and extend full monitoring coverage on all type of events,3,2,3,2,2,3.0,4.5,1.5,ProductOps,"Ernie Alert Refinement
Ernie Add Non-Payable Monitoring
Enrichment Anoamly Quality Signals",David,Faster Execution,,,,,,FALSE,FALSE,FALSE,FALSE
DataOps and Data teams reduce feeder effort by factor standardizing that reflects consistent numbers across the company.,Cut feeder alert handling time to near zero by unified spreading logic ,2,1,2,4,1,0.5,6.0,12,ProductOps,Feeder Simplification,David,Boost Decision Making ,,,,,,FALSE,FALSE,FALSE,FALSE
One entry point for complete visibility into visit logic and channel management.,Reduce the time and errors involved in updating new/existing channels by standardizing the Visit logic,3,2,4,1,1,6.0,12.0,2,ProductOps,"Phase 1: Data standardization
Phase 2: Metadata layer foundation
Phase 3: Self-service channel UI",David,Faster Execution,,,,,,FALSE,FALSE,FALSE,FALSE
Product Catalog,"Managing products by all teams becomes more efficient, visible and allows us to leverage the data for more uses",,,,,,,,,Cross function,Create product catalog - backend,Daiana,Faster Execution,,,9,9,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,"Bizdev & BPM, ProductOps, Content",New product managemnt screen ,Daiana,,,,9,9,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,"ProductOps, Content, Agent",Redefine usage of product features,Daiana,,,,8,7,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,"Bizdev & BPM, ProductOps, Content, Agent","Connect product catalog to funnels - eligibility, links, etc",Daiana,Boost Decision Making ,,,5,7,,FALSE,TRUE,FALSE,FALSE
Filtering,,,,,,,,,,"Bizdev & BPM, ProductOps, PM, Agent",Add filters infra and connect to product catalog,Daiana,Boost Decision Making ,,,9,9,,TRUE,FALSE,FALSE,FALSE
Migration,,,,,,,,,,"PM, ProductOps",Migrate all existing assets into the catalog and filters,Daiana,,,,9,9,,TRUE,FALSE,FALSE,FALSE
vendor managment,,,,,,,,,,"PM, ProductOps, Bizdev & BPM",vendor managment,Daiana,Faster Execution,,,5,8,,FALSE,TRUE,FALSE,FALSE
Prequals,Managing all forms & funnels from xFunnel,,,,,,,,,"ProductOps, PM",Migrate Prequals to xFunnel,,Faster Execution,,,9,4,,TRUE,FALSE,FALSE,FALSE
Hosted LP's forms,,,,,,,,,,"ProductOps, PM",Migrate Hosted LP's forms to xFunnel,,,,,6,4,,TRUE,FALSE,FALSE,FALSE
Hub platform,Managing hubs according to best pratices and to match the new search,,,,,,,,,Cross function,Create new platform for hubs management,,Faster Execution,,,9,9,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,"ProductOps, PM",Migrate all hubs to new platform,,,,,8,9,,FALSE,TRUE,FALSE,FALSE
,,,,,,,,,,Cross function,Add product catalog screens and logic to xHub,,,,,2,3,,FALSE,TRUE,FALSE,FALSE
,,,,,,,,,,Content,Content managment abilities to match hub managemnt,,,,,3,2,,FALSE,FALSE,TRUE,FALSE
,,,,,,,,,,Cross function,Frontend side user login for email marketing - infra,,,,,8,5,,FALSE,FALSE,FALSE,TRUE
AI optimisation models,,,,,,,,,,Bizdev & BPM,Models to reccomend bundels and cross selling,,,,,7,7,,FALSE,FALSE,TRUE,FALSE
Analytics in 1 platform,,,,,,,,,,"Bizdev & BPM, Analytics",Data dashboard for hub analysis of user behaviuor,,Boost Decision Making ,,,4,7,,FALSE,FALSE,TRUE,FALSE
,,,,,,,,,,,Improve data flow for cross vertical sales,,,,,6,9,,FALSE,FALSE,FALSE,FALSE
Self service postback generator in the hub,Publisher data enrichment for better optimisation and visibility,,,,,,,,,,Create postback for payble events from both client and server side,,Faster Execution,,,2,8,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Create postback / api endpoint for other events in the funnles,,,,,8,9,Do we need to chnage postback per channel?,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Add an automated model to publisher hub for auto creation ,,,,,4,8,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Enable epc predictions for publishers postbacks in marketplaces,,Boost Decision Making ,,,7,3,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Enable view and edits for old postback - migration,,,,,4,7,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Add postack logs,,,,,6,8,,FALSE,FALSE,FALSE,FALSE
Enabling quality metrics for publishers,,,,,,,,,,,Create quality report dashboard per industry accorsing to specific quality metrics,,Boost Decision Making ,,,9,6,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Add the ability to send profle fields upon request to publihsers ,,,,,5,7,,FALSE,FALSE,FALSE,FALSE
Data flow alligment to company flows,,,,,,,,,,,Reasearch data structure of publisher and allighn to other channels within NI,,,,,4,8,,FALSE,FALSE,FALSE,FALSE
API improvements ,,,,,,,,,,,"Research current API status and create endpoints, logs and support system ",,,,,5,2,,FALSE,FALSE,FALSE,FALSE
Hub improvements,Publisher hub as a full activity managment and alnalisys tool,,,,,,,,,,Add guides for hub use in each screen of the hub with FAQ,,Tasks Automated,,,9,8,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Creative auto creation AI tool for publisher use ,,,,,5,6,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Add UI events in the hub for usage data analysis,,,,,5,4,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Enable EOM payment amount for invoicing,,,,,1,7,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Create admin view user for internal view of publishers,,,,,2,8,,TRUE,FALSE,FALSE,FALSE
Nextpub+salesforce full sync,User manage publisher activity internaly with visiblity and intuitive flows,,,,,,,,,Bizdev & BPM,Allign nextpub assets export to include all data points and all assets,,Faster Execution,,,9,8,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,Bizdev & BPM,Publisher assets statuses managment in SF,,,,,7,6,,TRUE,FALSE,FALSE,FALSE
Nextpub+xBox full sync,,,,,,,,,,,Separate publisher behavoiur view to a different screen (expirence and inventory managemnt),,,,,8,6,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,Bizdev & BPM,Add vertical field in bridge pages for filtering purposes,,,,,7,6,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,Bizdev & BPM,Allow to pull existing publisher parameters as dropdown values in rules,,,,,9,8,,TRUE,FALSE,FALSE,FALSE
Data connection to nextpub,,,,,,,,,,Bizdev & BPM,Add visit and impression data to links in Nextpub,,,,,5,7,,TRUE,FALSE,FALSE,FALSE
Page managment entities in one screen,Page managment in one screen that contains all the entities for full view and management of the expirience,,,,,,,,,ProductOps,Complition of page mng components,,Faster Execution,,,5,3,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Mangae product feature from page,,,,,8,7,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Variantable pages,,,,,9,5,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,PLI connection to page,,,,,8,6,,FALSE,FALSE,FALSE,FALSE
Data enrichment platform,,,,,,,,,,,Page Data flow connection infra,,Boost Decision Making ,,,9,6,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,URL structure redefinition and creation - connet to campaign,,,,,7,5,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Filtering + data points,,,,,5,5,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Semantic layering,,,,,6,8,,FALSE,FALSE,FALSE,FALSE
Audiences,,,,,,,,,,,Defining audience per tests and pages,,Faster Execution,,,7,7,,FALSE,FALSE,FALSE,FALSE
AE restructure and redfinition,Users dvelop and manage expiriences more easily in the dedicated screens in xbox,,,,,,,,,ProductOps,"Refactor AE contextual behavoiur, abilities and testing options",,Faster Execution,,,9,6,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Define clear guidelines for development and usage of AE,,,,,8,7,,FALSE,FALSE,FALSE,FALSE
AE schema use in other elemetns,,,,,,,,,,Developers,Enable easy schema for developers in other screens in xbox,,,,,9,5,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Reasearch UI managment componenets,,,,,,,,FALSE,FALSE,FALSE,FALSE
Nextpub for internal use,Users utilise publishers ability for internal use for new channels,,,,,,,,,,Add the option to auto create links for inapp and internal references such as listicles,,Faster Execution,,,8,7,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Widget serving on server side for easy cross vertical managment,,Tasks Automated,,,9,8,,FALSE,FALSE,FALSE,FALSE
Publisher hub for imternal use,,,,,,,,,,,Creative approval automatic process for MC channels ,,Tasks Automated,,,9,7,,FALSE,FALSE,FALSE,FALSE
Validation tools,Platforms automated tools enrichment,,,,,,,,,"ProductOps, PM, Content",Integrate a validtion tool for both frontend and backend process in xFunnel,,Tasks Automated,,,9,9,,TRUE,FALSE,FALSE,FALSE
Previewing tools,,,,,,,,,,"ProductOps, PM, Content",Add preview option within xFunnel,,,,,7,8,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Add preview option within xBox,,,,,8,7,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Add a theme selection option in xBox expiriences,,,,,7,8,,FALSE,TRUE,FALSE,FALSE
AI assitance,,,,,,,,,,Cross function,Add data visualisation - user flow in charts & hubs (using semntic layering),,,2,,9,9,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,Cross function,"Add AI tool assistant in xbox for search, bulk actions and training ",,,,,9,9,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Add recommadations for content acording to vertical context in competiton,,,,,4,6,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,ProductOps,Automate operational actions using integrations to the company platforms,,,,,9,9,"- btc optimiser
- validation",TRUE,FALSE,FALSE,FALSE
Support intgrations from xFunnel,New channels managmet,,,,,,,,,,Fully implemet leadads infra,,Faster Execution,xbox,,9,4,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Manage chatbots from xFunnel,,,xfunnel,,5,5,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Integrate with new search engines,,,nextpub,,8,6,,FALSE,FALSE,FALSE,FALSE
,Users management,,,,,,,,,Cross function,Add user management to xbox and create users pull,,Boost Decision Making ,publishers hub,,7,8,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,,Segment views according to users and create mangemnt screen that combine all the tools and integrtions per user type,,Tasks Automated,blee,,8,7,,FALSE,FALSE,FALSE,FALSE
,,,,,,,,,,,Create alert system from platforms to email,,,,,9,7,,FALSE,FALSE,FALSE,FALSE
Knowlege base,Agentic internal user,,,,,,,,,,Integartions for all data sources into one place,,Tasks Automated,,,8,9,,FALSE,FALSE,FALSE,FALSE
Low touch veticals auto managment,,,,,,,,,,Cross function,"Create PO agent to idiate, create and test optimisation tools on simple verticals",,,,,5,9,,TRUE,FALSE,FALSE,FALSE
,,,,,,,,,,Cross function,copy condition,,,,,,,,,,,
Comliance,,,,,,,,,,"Legal, PPC","Integrate to Blee - platforms: publisher hub, marketing platform etc",,,,,,,,,,,
,,,,,,,,,,,Add semantic layering - user flow in site,,,,,,,,,,,
,,,,,,,,,,,create links internaly for new channels,,,,,,,,,,,`;

export const INITIAL_DREAMS = parseCSV(CSV_DATA);