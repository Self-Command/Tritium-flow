import { ClientOnly } from 'vuepress/client';

import Tabs from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/Tabs.vue';
import CodeTabs from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/CodeTabs.vue';
import PDFViewer from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/PDFViewer.vue';
import Bilibili from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/Bilibili.vue';
import Youtube from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/Youtube.vue';
import CodePen from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/CodePen.vue';
import JSFiddle from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/JsFiddle.vue';
import Replit from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/Replit.vue';
import CodeSandbox from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/CodeSandbox.vue';
import Plot from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/Plot.vue';
import CodeRepl from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/CodeRepl.vue';
import CanIUse from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/CanIUse.vue';
import FileTreeNode from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/FileTreeNode.vue';
import VPCodeTree from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/VPCodeTree.vue';
import ArtPlayer from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/ArtPlayer.vue';
import AudioReader from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/AudioReader.vue';
import VPDemoBasic from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/VPDemoBasic.vue';
import VPDemoNormal from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/VPDemoNormal.vue';
import Annotation from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/Annotation.vue';
import Abbreviation from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/Abbreviation.vue';
import VPTimeline from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/VPTimeline.vue';
import VPTimelineItem from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/VPTimelineItem.vue';
import VPCollapse from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/VPCollapse.vue';
import VPCollapseItem from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/VPCollapseItem.vue';
import VPField from '../../../../node_modules/vuepress-plugin-md-power/lib/client/components/VPField.vue';

import ChartJS from '../../../../node_modules/vuepress-plugin-md-enhance/lib/client/components/ChartJS.js';
import ECharts from '../../../../node_modules/vuepress-plugin-md-enhance/lib/client/components/ECharts.js';
import FlowChart from '../../../../node_modules/vuepress-plugin-md-enhance/lib/client/components/FlowChart.js';
import KotlinPlayground from '../../../../node_modules/vuepress-plugin-md-enhance/lib/client/components/KotlinPlayground.js';
import MarkMap from '../../../../node_modules/vuepress-plugin-md-enhance/lib/client/components/MarkMap.js';
import Mermaid from '../../../../node_modules/vuepress-plugin-md-enhance/lib/client/components/Mermaid.js';
import SandPack from '../../../../node_modules/vuepress-plugin-md-enhance/lib/client/components/SandPack.js';
import VuePlayground from '../../../../node_modules/vuepress-plugin-md-enhance/lib/client/components/VuePlayground.js';

import PreviewIcon from './PreviewIcon.vue';

export const plumePreviewComponents = {
  ClientOnly,
  Tabs,
  CodeTabs,
  PDFViewer,
  VideoBilibili: Bilibili,
  VideoYoutube: Youtube,
  CodePenViewer: CodePen,
  JSFiddleViewer: JSFiddle,
  ReplitViewer: Replit,
  CodeSandboxViewer: CodeSandbox,
  Plot,
  CodeRepl,
  CanIUseViewer: CanIUse,
  FileTreeNode,
  VPCodeTree,
  ArtPlayer,
  AudioReader,
  VPDemoBasic,
  VPDemoNormal,
  Annotation,
  Abbreviation,
  VPTimeline,
  VPTimelineItem,
  VPCollapse,
  VPCollapseItem,
  VPField,
  ChartJS,
  ECharts,
  FlowChart,
  KotlinPlayground,
  MarkMap,
  Mermaid,
  SandPack,
  VuePlayground,
  Icon: PreviewIcon,
  VPIcon: PreviewIcon,
};
