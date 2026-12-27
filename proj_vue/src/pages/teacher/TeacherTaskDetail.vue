<template>
  <TeacherLayout>
    <!-- 任务不存在（与原页面保持一致的兜底分支） -->
    <div v-if="!task" class="flex flex-col items-center justify-center py-24 gap-4">
      <AlertCircle :size="40" class="text-muted-foreground/50" />
      <p class="text-muted-foreground">任务不存在</p>
      <button
        type="button"
        class="flex items-center gap-2 h-9 px-4 border border-border rounded-xl text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
        @click="router.back()"
      >
        <ArrowLeft :size="15" />返回
      </button>
    </div>

    <div v-else class="space-y-4">
      <!-- 返回 -->
      <button
        type="button"
        class="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
        @click="router.push(`/teacher/courses/${courseId}`)"
      >
        <ArrowLeft :size="16" />返回课程详情
      </button>

      <!-- 任务基本信息 -->
      <div class="bg-white rounded-2xl border border-border p-5">
        <div class="flex items-start justify-between gap-3 flex-wrap">
          <div class="flex-1 min-w-0">
            <h1 class="text-xl font-bold text-foreground">{{ task.name }}</h1>
            <div class="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground flex-wrap">
              <span>{{ task.chapter }}</span>
              <span>·</span>
              <span>类型：{{ task.type }}</span>
              <span>·</span>
              <span>截止：{{ task.deadline }}</span>
              <span
                v-if="task.peerReview"
                class="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium"
              >已开启互评</span>
            </div>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <button
              type="button"
              class="flex items-center gap-1.5 h-9 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
              @click="router.push(`/teacher/courses/${courseId}/tasks/${taskId}/review`)"
            >
              <FileText :size="14" />批改作业
            </button>
            <div class="flex gap-0.5">
              <Star
                v-for="i in 5"
                :key="i"
                :size="11"
                :class="i <= task.difficulty ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'"
              />
            </div>
            <span
              class="text-xs px-2.5 py-1 rounded-full font-medium"
              :class="task.status === '已完成' ? 'bg-emerald-50 text-emerald-700' : task.status === '已逾期' ? 'bg-red-50 text-red-600' : task.status === '未开始' ? 'bg-muted text-muted-foreground' : 'bg-amber-50 text-amber-700'"
            >
              {{ task.status }}
            </span>
          </div>
        </div>
        <div class="mt-4">
          <div class="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>整体完成率</span>
            <span class="font-semibold text-foreground">{{ task.completionRate }}%</span>
          </div>
          <div class="h-2 bg-muted rounded-full overflow-hidden">
            <div class="h-full bg-primary rounded-full transition-all" :style="{ width: `${task.completionRate}%` }" />
          </div>
        </div>
      </div>

      <!-- Tab 导航 -->
      <div class="bg-white rounded-2xl border border-border overflow-hidden">
        <div class="flex border-b border-border overflow-x-auto">
          <button
            v-for="t in visibleTabs"
            :key="t"
            type="button"
            class="px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0"
            :class="activeTab === t ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'"
            @click="activeTab = t"
          >
            {{ t }}
          </button>
        </div>

        <!-- ── 子任务列表 ── -->
        <div v-if="activeTab === '子任务列表'" class="p-4 space-y-4">
          <div v-if="involvedGroups.length === 0" class="py-8 text-center text-muted-foreground text-sm">
            暂无小组参与此任务
          </div>
          <div v-for="g in involvedGroups" :key="g.id" class="space-y-1.5">
            <div class="flex items-center gap-2 px-1">
              <div class="w-5 h-5 rounded-lg bg-primary/15 flex items-center justify-center text-xs text-primary font-bold">{{ g.name[0] }}</div>
              <span class="text-sm font-semibold text-foreground">{{ g.name }}</span>
              <span class="text-xs text-muted-foreground">{{ subsOf(g.id).length }} 个子任务</span>
            </div>
            <div v-for="st in subsOf(g.id)" :key="st.id" class="border border-border rounded-xl overflow-hidden">
              <div class="flex items-center gap-3 px-4 py-3 bg-white">
                <div
                  class="w-4 h-4 flex items-center justify-center shrink-0"
                  :class="st.status === '已完成' ? 'text-emerald-500' : st.status === '待审核' ? 'text-blue-500' : st.status === '进行中' ? 'text-amber-500' : 'text-muted-foreground'"
                >
                  <CheckCircle2 v-if="st.status === '已完成'" :size="15" />
                  <Clock v-else :size="15" />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-medium text-foreground">{{ st.name }}</span>
                    <span
                      class="text-xs px-1.5 py-0.5 rounded-full font-medium"
                      :class="DIFF_CLS[st.difficulty] ?? 'bg-muted text-muted-foreground'"
                    >{{ st.difficulty }}</span>
                  </div>
                  <div class="text-xs text-muted-foreground mt-0.5">
                    {{ st.assignee ?? '待指派' }} · 截止 {{ st.deadline }}
                  </div>
                </div>
                <span
                  class="text-xs px-2.5 py-1 rounded-full font-medium shrink-0"
                  :class="STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'"
                >
                  {{ st.status }}
                </span>
                <span v-if="st.submissions.length > 0" class="text-xs text-muted-foreground shrink-0">{{ st.submissions.length }} 次提交</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ── 提交情况（小组卡片 → 展开详情 + 打分）── -->
        <div v-if="activeTab === '提交情况'" class="p-4 space-y-3">
          <p class="text-xs text-muted-foreground">点击展开查看每组提交内容，可对文件进行预览并打分。</p>
          <div v-if="involvedGroups.length === 0" class="py-8 text-center text-muted-foreground text-sm">
            暂无小组参与此任务
          </div>

          <div v-for="g in involvedGroups" :key="g.id" class="bg-white border border-border rounded-2xl overflow-hidden">
            <!-- 小组头部 -->
            <div class="flex items-center gap-3 px-4 py-3.5 bg-muted/20 flex-wrap" :class="{ 'border-b border-border': !collapsedGroupIds.has(g.id) }">
              <button
                type="button"
                class="w-7 h-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors shrink-0"
                :title="collapsedGroupIds.has(g.id) ? '展开小组' : '折叠小组'"
                @click="toggleGroup(g.id)"
              >
                <ChevronDown v-if="collapsedGroupIds.has(g.id)" :size="16" />
                <ChevronUp v-else :size="16" />
              </button>
              <div class="flex -space-x-1.5 shrink-0">
                <div
                  v-for="m in g.members.slice(0, 4)"
                  :key="m"
                  class="w-7 h-7 rounded-full bg-primary/20 border-2 border-white flex items-center justify-center text-xs text-primary font-bold"
                >
                  {{ m[0] }}
                </div>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-semibold text-foreground text-sm">{{ g.name }}</span>
                  <span class="text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">组长：{{ g.leader }}</span>
                  <span
                    class="text-xs px-2 py-0.5 rounded-full font-medium"
                    :class="submittedCount(g.id) > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-muted-foreground'"
                  >
                    {{ submittedCount(g.id) > 0 ? `${submittedCount(g.id)} 项已提交` : '暂无提交' }}
                  </span>
                </div>
                <div class="text-xs text-muted-foreground mt-0.5">
                  子任务 {{ finishedCount(g.id) }}/{{ subsOf(g.id).length }} 已完成/待审
                </div>
              </div>
              <!-- 任务总评：教师对整个任务（小组）的最终打分；打分后锁定，避免重复打分 -->
              <div class="flex items-center gap-2 shrink-0">
                <span class="text-xs text-muted-foreground">任务总评</span>
                <template v-if="isScoreLocked(g.id)">
                  <span class="text-sm font-bold text-emerald-600">{{ savedScores[g.id] }} 分</span>
                  <button
                    type="button"
                    class="h-8 px-3 border border-border text-foreground text-xs rounded-xl hover:bg-muted/50 transition-colors"
                    @click="unlockScore(g.id)"
                  >
                    修改
                  </button>
                </template>
                <template v-else>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    :value="groupScores[g.id] ?? ''"
                    placeholder="0–100"
                    class="w-20 h-8 px-2 rounded-xl border border-border text-sm text-center outline-none focus:border-primary transition-colors"
                    @input="groupScores[g.id] = $event.target.value"
                  />
                  <button
                    type="button"
                    class="h-8 px-3 bg-primary text-primary-foreground text-xs rounded-xl font-semibold hover:opacity-90 transition-opacity"
                    @click="handleScore(g.id, g.name)"
                  >
                    {{ savedScores[g.id] !== undefined ? '更新' : '打分' }}
                  </button>
                </template>
              </div>
            </div>

            <div v-if="!collapsedGroupIds.has(g.id)">
            <!-- 小组整体成果（组内成员合并提交的整体结果） -->
            <div v-if="groupOverallSubs(g.id).length > 0" class="px-4 py-3 border-b border-border bg-emerald-50/40">
              <div class="text-xs font-semibold text-foreground mb-2 flex items-center gap-1.5">
                <Users :size="12" class="text-emerald-600" />小组整体成果
                <span class="text-muted-foreground font-normal">{{ groupOverallSubs(g.id).length }} 次提交</span>
              </div>
              <div class="space-y-2">
                <div v-for="sub in groupOverallSubs(g.id)" :key="sub.id" class="bg-white rounded-xl border border-border p-3">
                  <div class="flex items-center gap-2 mb-1.5">
                    <div class="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold shrink-0">{{ sub.author[0] }}</div>
                    <span class="text-xs font-medium text-foreground">{{ sub.author }}</span>
                    <span class="text-xs text-muted-foreground">{{ sub.time }}</span>
                    <button
                      type="button"
                      class="ml-auto text-xs text-primary border border-primary/30 rounded-lg px-2 h-6 hover:bg-primary/5 transition-colors"
                      @click="previewFile = { name: `${sub.author} 的小组整体成果`, type: 'txt', size: `${(sub.content || '').length} 字`, preview: sub.content || '（无文字内容）' }"
                    >
                      预览
                    </button>
                  </div>
                  <p class="text-xs text-foreground leading-relaxed whitespace-pre-wrap break-words">{{ sub.content }}</p>
                  <div v-if="sub.files.length > 0" class="text-xs text-muted-foreground mt-1">
                    附件：{{ sub.files.map((f) => f.name).join('、') }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 子任务列表 -->
            <div v-if="subsOf(g.id).length === 0" class="px-4 py-4 text-xs text-muted-foreground">该组暂无确认子任务</div>
            <div v-else class="divide-y divide-border">
              <div v-for="st in subsOf(g.id)" :key="st.id">
                <!-- 子任务行 -->
                <button
                  type="button"
                  class="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors text-left"
                  @click="hasSub(st) && toggleSub(st.id)"
                >
                  <div
                    class="w-4 h-4 flex items-center justify-center shrink-0"
                    :class="st.status === '已完成' || st.status === '待审核' ? 'text-emerald-500' : st.status === '进行中' ? 'text-amber-500' : 'text-muted-foreground'"
                  >
                    <CheckCircle2 v-if="st.status === '已完成'" :size="15" />
                    <Clock v-else :size="15" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-sm font-medium text-foreground">{{ st.name }}</span>
                      <span
                        class="text-xs px-1.5 py-0.5 rounded-full font-medium"
                        :class="DIFF_CLS[st.difficulty] ?? 'bg-muted text-muted-foreground'"
                      >{{ st.difficulty }}</span>
                    </div>
                    <div class="text-xs text-muted-foreground mt-0.5">
                      <span v-if="st.assignee">{{ st.assignee }}</span>
                      <span v-else class="text-amber-600">待指派</span> · 截止 {{ st.deadline }}
                    </div>
                  </div>
                  <span
                    class="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
                    :class="STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'"
                  >
                    {{ st.status }}
                  </span>
                  <span v-if="hasSub(st)" class="text-muted-foreground shrink-0">
                    <ChevronUp v-if="expandedSubIds.has(st.id)" :size="14" />
                    <ChevronDown v-else :size="14" />
                  </span>
                  <span v-else class="text-xs text-muted-foreground shrink-0">无提交</span>
                </button>

                <!-- 展开：提交详情 + 文件预览 -->
                <div
                  v-if="expandedSubIds.has(st.id) && hasSub(st)"
                  class="px-4 pb-3 bg-muted/10 space-y-3 border-t border-border/60"
                >
                  <div v-for="sub in st.submissions" :key="sub.id" class="bg-white rounded-xl border border-border p-3.5 mt-3">
                    <div class="flex items-center gap-2 mb-2">
                      <div class="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold shrink-0">{{ sub.author[0] }}</div>
                      <span class="text-xs font-medium text-foreground">{{ sub.author }}</span>
                      <span class="text-xs text-muted-foreground">{{ sub.time }}</span>
                      <span
                        class="ml-auto text-xs px-2 py-0.5 rounded-full font-medium"
                        :class="sub.status === '已通过' ? 'bg-emerald-50 text-emerald-700' : sub.status === '待审核' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-600'"
                      >
                        {{ sub.status }}
                      </span>
                    </div>
                    <p class="text-xs text-foreground leading-relaxed mb-2.5">{{ sub.content }}</p>
                    <!-- 文件列表 -->
                    <div v-if="sub.files.length > 0" class="space-y-1.5">
                      <div v-for="(f, fi) in sub.files" :key="fi" class="flex items-center gap-2 bg-muted/40 rounded-lg px-3 py-2">
                        <component :is="fileIcon(f.type).icon" :size="14" :class="fileIcon(f.type).cls" />
                        <span class="flex-1 min-w-0 text-xs text-foreground truncate">{{ f.name }}</span>
                        <span class="text-xs text-muted-foreground shrink-0">{{ f.size }}</span>
                        <button
                          type="button"
                          class="flex items-center gap-1 h-6 px-2 text-xs text-primary border border-primary/30 rounded-lg hover:bg-primary/5 transition-colors shrink-0"
                          @click="previewFile = f"
                        >
                          <Eye :size="11" />预览
                        </button>
                      </div>
                    </div>
                    <!-- 打回：小组任务不设单条通过/驳回，由教师最终对整个任务打分 -->
                    <div v-if="sub.status === '待审核'" class="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-border/60">
                      <span class="text-xs text-muted-foreground">不符合要求可打回，学生可修改后重做：</span>
                      <button
                        type="button"
                        class="h-6 px-2.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                        :disabled="sub.status === '已打回'"
                        @click="handleReject(sub)"
                      >
                        {{ sub.status === '已打回' ? '已打回' : '打回' }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>

          <!-- 文件预览面板 -->
          <div v-if="previewFile" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div class="bg-white rounded-2xl border border-border w-full max-w-lg max-h-[80vh] overflow-y-auto">
              <div class="flex items-center justify-between px-5 py-4 border-b border-border">
                <div class="flex items-center gap-2.5 min-w-0">
                  <component :is="fileIcon(previewFile.type).icon" :size="14" :class="fileIcon(previewFile.type).cls" />
                  <span class="font-semibold text-foreground text-sm truncate">{{ previewFile.name }}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    class="flex items-center gap-1.5 h-8 px-3 border border-border rounded-xl text-xs text-muted-foreground hover:bg-muted/50 transition-colors"
                    @click="toast.success('下载中...')"
                  >
                    <Download :size="12" />下载
                  </button>
                  <button
                    type="button"
                    class="w-8 h-8 flex items-center justify-center rounded-xl text-muted-foreground hover:bg-muted/50 transition-colors text-lg"
                    @click="previewFile = null"
                  >
                    ×
                  </button>
                </div>
              </div>
              <div class="p-5">
                <div class="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
                  <span>类型：{{ previewFile.type.toUpperCase() }}</span>
                  <span>大小：{{ previewFile.size }}</span>
                </div>
                <div class="bg-muted/30 rounded-xl p-4 border border-border">
                  <p class="text-xs font-semibold text-muted-foreground mb-2">文件内容预览</p>
                  <p class="text-sm text-foreground leading-relaxed">{{ previewFile.preview }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ── 互评（按小组）── -->
        <div v-if="activeTab === '互评'" class="p-4 space-y-4">
          <!-- 互评设置：需任务开启互评 且 所有小组完成总评打分后才可开启 -->
          <div class="bg-white border border-border rounded-2xl p-4 space-y-3">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-sm font-semibold text-foreground">互评设置</span>
              <span class="text-xs text-muted-foreground">任务总评结束后，开启组内互评，对组员单独赋分</span>
            </div>
            <!-- 前置条件提示 -->
            <div v-if="!task.peerReview" class="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
              <AlertCircle :size="14" class="shrink-0 mt-0.5" />
              <span>该任务未开启互评功能。请在课程任务列表中<b>编辑任务</b>并勾选「开启互评」。</span>
            </div>
            <div v-else-if="!allGroupsScored" class="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
              <AlertCircle :size="14" class="shrink-0 mt-0.5" />
              <span class="flex-1">请先完成所有小组的任务总评打分后再开启互评（已完成 <b>{{ scoredCount }}/{{ involvedGroups.length }}</b>）。</span>
              <button type="button" class="text-primary hover:underline shrink-0 font-medium" @click="activeTab = '子任务列表'">去打分</button>
            </div>
            <div v-else class="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5">
              <CheckCircle2 :size="14" class="shrink-0" />
              <span>已满足开启条件：任务已开启互评，且全部 {{ involvedGroups.length }} 个小组已完成总评打分。</span>
            </div>
            <div class="flex items-center gap-3 flex-wrap">
              <label class="flex items-center gap-1.5 text-xs text-foreground" :class="{ 'opacity-50 pointer-events-none': peerSession }">
                <input v-model="peerAnonymous" type="radio" :value="true" :disabled="!!peerSession" /> 匿名互评
              </label>
              <label class="flex items-center gap-1.5 text-xs text-foreground" :class="{ 'opacity-50 pointer-events-none': peerSession }">
                <input v-model="peerAnonymous" type="radio" :value="false" :disabled="!!peerSession" /> 实名互评
              </label>
              <button
                type="button"
                class="h-8 px-3 text-xs rounded-xl font-semibold transition-opacity"
                :class="peerReviewReady ? 'bg-primary text-primary-foreground hover:opacity-90' : 'bg-muted text-muted-foreground cursor-not-allowed'"
                :disabled="!peerReviewReady"
                @click="openPeerReview"
              >
                {{ peerSession ? '重新开启互评' : '开启互评' }}
              </button>
              <span v-if="peerSession" class="text-xs text-emerald-600">
                当前：{{ peerSession.status }} · {{ peerSession.anonymous ? '匿名' : '实名' }}
              </span>
            </div>
          </div>

          <!-- 小组切换 -->
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs text-muted-foreground shrink-0">查看小组：</span>
            <button
              v-for="pg in peerDataForTask"
              :key="pg.groupId"
              type="button"
              class="h-8 px-3 rounded-xl text-xs font-medium border transition-colors"
              :class="peerGroupId === pg.groupId ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/40'"
              @click="peerGroupId = pg.groupId"
            >
              {{ pg.groupName }}
            </button>
          </div>

          <div v-if="selectedPeerGroup" class="space-y-3">
            <div class="flex items-center gap-2 px-1">
              <div class="w-5 h-5 rounded-lg bg-primary/15 flex items-center justify-center text-xs text-primary font-bold">{{ selectedPeerGroup.groupName[0] }}</div>
              <span class="text-sm font-semibold text-foreground">{{ selectedPeerGroup.groupName }}</span>
              <span class="text-xs text-muted-foreground">· {{ selectedPeerGroup.members.length }} 名成员互评结果</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full min-w-[520px]">
                <thead class="bg-muted/50">
                  <tr>
                    <th
                      v-for="h in ['成员', '平均得分', '评语摘要', '各成员打分', '状态']"
                      :key="h"
                      class="text-left px-4 h-10 text-xs font-semibold text-muted-foreground whitespace-nowrap"
                    >
                      {{ h }}
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  <tr v-for="m in selectedPeerGroup.members" :key="m.name" class="hover:bg-muted/20 transition-colors">
                    <td class="px-4 py-3 whitespace-nowrap">
                      <div class="flex items-center gap-2">
                        <div class="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-bold shrink-0">{{ m.name[0] }}</div>
                        <span class="text-xs font-medium text-foreground">{{ m.name }}</span>
                      </div>
                    </td>
                    <td class="px-4 py-3 whitespace-nowrap">
                      <span
                        class="text-sm font-bold"
                        :class="m.avgScore >= 85 ? 'text-emerald-600' : m.avgScore >= 70 ? 'text-foreground' : 'text-red-500'"
                      >
                        {{ m.avgScore }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-xs text-muted-foreground max-w-[180px] truncate">{{ m.comment }}</td>
                    <td class="px-4 py-3 whitespace-nowrap">
                      <div class="flex gap-1.5 flex-wrap">
                        <span
                          v-for="entry in Object.entries(m.scores)"
                          :key="entry[0]"
                          class="text-xs bg-muted/60 px-2 py-0.5 rounded-full text-muted-foreground"
                        >
                          {{ entry[0] }}: {{ entry[1] }}
                        </span>
                      </div>
                    </td>
                    <td class="px-4 py-3 whitespace-nowrap">
                      <span v-if="m.avgScore < 60" class="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">异常</span>
                      <span v-else class="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">正常</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div v-else class="py-8 text-center text-muted-foreground text-sm">暂无互评数据</div>
        </div>

        <!-- ── 统计（按小组）── -->
        <div v-if="activeTab === '统计'" class="p-4 space-y-4">
          <!-- 小组切换 -->
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs text-muted-foreground shrink-0">查看小组：</span>
            <button
              v-for="ag in analyticsForTask"
              :key="ag.groupId"
              type="button"
              class="h-8 px-3 rounded-xl text-xs font-medium border transition-colors"
              :class="statsGroupId === ag.groupId ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/40'"
              @click="statsGroupId = ag.groupId"
            >
              {{ ag.groupName }}
            </button>
          </div>

          <div v-if="selectedStatsGroup" class="space-y-4">
            <div class="flex items-center gap-2 px-1">
              <div class="w-5 h-5 rounded-lg bg-primary/15 flex items-center justify-center text-xs text-primary font-bold">{{ selectedStatsGroup.groupName[0] }}</div>
              <span class="text-sm font-semibold text-foreground">{{ selectedStatsGroup.groupName }}</span>
            </div>

            <!-- 汇总数字 -->
            <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div
                v-for="card in statCards"
                :key="card.label"
                class="bg-muted/30 rounded-xl p-4 text-center border border-border"
              >
                <div class="text-2xl font-bold text-foreground">{{ card.value }}</div>
                <div class="text-xs text-muted-foreground mt-1">{{ card.label }}</div>
              </div>
            </div>

            <!-- 参与度趋势 -->
            <div class="bg-white rounded-2xl border border-border p-4">
              <div class="flex items-center gap-2 mb-3">
                <BarChart2 :size="15" class="text-primary" />
                <span class="text-sm font-semibold text-foreground">参与度趋势（近8周）</span>
              </div>
              <div class="w-full min-w-0 overflow-hidden">
                <BaseChart :option="participationOption" :height="180" />
              </div>
            </div>

            <!-- 子任务完成情况 -->
            <div class="bg-white rounded-2xl border border-border overflow-hidden">
              <div class="px-4 py-3 border-b border-border flex items-center gap-2">
                <Users :size="14" class="text-primary" />
                <span class="text-sm font-semibold text-foreground">子任务完成情况</span>
              </div>
              <div class="divide-y divide-border">
                <div v-for="st in subsOf(selectedStatsGroup.groupId)" :key="st.id" class="flex items-center gap-3 px-4 py-3">
                  <div
                    class="w-2 h-2 rounded-full shrink-0"
                    :class="st.status === '已完成' ? 'bg-emerald-500' : st.status === '待审核' ? 'bg-blue-500' : st.status === '进行中' ? 'bg-amber-400' : 'bg-muted-foreground/40'"
                  />
                  <div class="flex-1 min-w-0">
                    <div class="text-sm font-medium text-foreground truncate">{{ st.name }}</div>
                    <div class="text-xs text-muted-foreground">{{ st.assignee ?? '待指派' }}</div>
                  </div>
                  <span
                    class="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
                    :class="STATUS_CLS[st.status] ?? 'bg-muted text-muted-foreground'"
                  >
                    {{ st.status }}
                  </span>
                  <ChevronRight :size="14" class="text-muted-foreground shrink-0" />
                </div>
              </div>
            </div>

            <!-- 词云 / 关键词 -->
            <div v-if="selectedStatsGroup.wordCloud.length > 0" class="bg-white rounded-2xl border border-border p-4">
              <div class="text-sm font-semibold text-foreground mb-3">高频关键词</div>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="w in selectedStatsGroup.wordCloud"
                  :key="w.name"
                  class="px-2.5 py-1 rounded-full border border-border text-xs font-medium text-foreground"
                  :style="{ fontSize: `${Math.max(11, Math.min(16, 11 + w.value / 15))}px` }"
                >
                  {{ w.name }}
                </span>
              </div>
            </div>
          </div>
          <div v-else class="py-8 text-center text-muted-foreground text-sm">暂无统计数据</div>
        </div>
      </div>
    </div>
  </TeacherLayout>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import TeacherLayout from '@/components/layouts/TeacherLayout.vue';
import BaseChart from '@/components/charts/BaseChart.vue';
import {
  tasks, groups as allGroups, confirmedSubTasks, submissions, peerReviewSessions, taskPeerReviewData, taskGroupAnalytics,
  refreshTasks, refreshGroups, refreshPeerReviews,
} from '@/data/appData';
import http from '@/services/http';
import {
  ArrowLeft, CheckCircle2, Clock, AlertCircle, Users,
  Star, BarChart2, FileText, ChevronDown, ChevronUp, FileSpreadsheet,
  File, Image, Archive, ChevronRight, Eye, Download,
} from 'lucide-vue-next';
import { toast } from 'vue-sonner';
import { COLORS, barOption } from '@/lib/charts';

const route = useRoute();
const router = useRouter();

const courseId = route.params.id;
const taskId = route.params.taskId;

// ── 常量 ──────────────────────────────────────────────────────
const TABS = ['子任务列表', '提交情况', '互评', '统计'];

const STATUS_CLS = {
  已完成: 'bg-emerald-50 text-emerald-700',
  进行中: 'bg-amber-50 text-amber-700',
  待审核: 'bg-blue-50 text-blue-700',
  未开始: 'bg-muted text-muted-foreground',
  已逾期: 'bg-red-50 text-red-600',
};

const DIFF_CLS = {
  简单: 'bg-emerald-50 text-emerald-700',
  中等: 'bg-blue-50 text-blue-700',
  困难: 'bg-amber-50 text-amber-700',
  专家: 'bg-red-50 text-red-600',
};

// ── 文件图标 ─────────────────────────────────────────────────
function fileIcon(type) {
  if (type === 'pdf') return { icon: FileText, cls: 'text-red-500 shrink-0' };
  if (type === 'docx') return { icon: FileText, cls: 'text-blue-500 shrink-0' };
  if (type === 'xlsx') return { icon: FileSpreadsheet, cls: 'text-emerald-600 shrink-0' };
  if (type === 'pptx') return { icon: FileText, cls: 'text-orange-500 shrink-0' };
  if (type === 'png' || type === 'jpg') return { icon: Image, cls: 'text-violet-500 shrink-0' };
  if (type === 'zip') return { icon: Archive, cls: 'text-muted-foreground shrink-0' };
  return { icon: File, cls: 'text-muted-foreground shrink-0' };
}

// ── 主页面 ────────────────────────────────────────────────────
const activeTab = ref('子任务列表');

const task = computed(() => tasks.find((t) => t.id === taskId && t.courseId === courseId) || null);

// 本任务所有小组的确认子任务（扁平）
const allGroupSubs = computed(() =>
  Object.entries(confirmedSubTasks)
    .filter(([key]) => key.startsWith(`${taskId}--`))
    .flatMap(([, subs]) => subs)
);

// 参与本任务的小组列表（含仅有小组整体成果提交、尚未建子任务的小组）
const involvedGroupIds = computed(() => {
  const ids = new Set(allGroupSubs.value.map((s) => s.groupId));
  submissions
    .filter((s) => s.taskId === taskId && s.groupId && !s.subtaskId)
    .forEach((s) => ids.add(s.groupId));
  return Array.from(ids);
});
const involvedGroups = computed(() => allGroups.filter((g) => g.courseId === courseId && involvedGroupIds.value.includes(g.id)));

const visibleTabs = computed(() => TABS);

const subsOf = (groupId) => (confirmedSubTasks[`${taskId}--${groupId}`] ?? []).map((st) => ({
  ...st,
  submissions: st.submissions.filter((s) => s.status !== '已打回'),
}));
const hasSub = (st) => st.submissions.length > 0;
const submittedCount = (groupId) => subsOf(groupId).filter((s) => s.submissions.length > 0).length;
const finishedCount = (groupId) =>
  subsOf(groupId).filter((s) => s.status === '已完成' || s.status === '待审核').length;

// 小组整体成果提交（无 subtaskId，仅 groupId）
const groupOverallSubs = (groupId) => submissions.filter(
  (s) => s.taskId === taskId && s.groupId === groupId && !s.subtaskId && s.status !== '已打回',
).map((s) => ({ ...s, author: s.student }));

// ── 互评设置（实名/匿名）──
const peerSession = computed(() => peerReviewSessions.find((s) => s.taskId === taskId));
const peerAnonymous = ref(true);

// 互评前置条件：任务开启了互评 且 所有参与小组都已完成任务总评打分
const scoredCount = computed(() => involvedGroups.value.filter((g) => savedScores[g.id] !== undefined).length);
const allGroupsScored = computed(() => involvedGroups.value.length > 0 && scoredCount.value === involvedGroups.value.length);
const peerReviewReady = computed(() => Boolean(task.value?.peerReview) && allGroupsScored.value);

async function openPeerReview() {
  if (!task.value) return;
  if (!task.value.peerReview) {
    toast.error('该任务未开启互评，请在发布/编辑任务时勾选「开启互评」');
    return;
  }
  if (!allGroupsScored.value) {
    toast.error(`请先完成所有小组的任务总评打分（已完成 ${scoredCount.value}/${involvedGroups.value.length}）后再开启互评`);
    return;
  }
  try {
    if (peerSession.value) {
      await http.patch(`/peer-reviews/sessions/${peerSession.value.id}/status`, { status: '进行中' });
      await http.put(`/tasks/${taskId}`, { peerReviewOpen: true });
    } else {
      await http.post('/peer-reviews/sessions', {
        taskId,
        courseId,
        title: `${task.value.name} · 组内互评`,
        anonymous: peerAnonymous.value,
        commentRequired: false,
      });
      await http.put(`/tasks/${taskId}`, { peerReviewOpen: true });
    }
    await refreshPeerReviews();
    await refreshTasks();
    toast.success(`互评已开启（${peerAnonymous.value ? '匿名' : '实名'}）`);
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
}

// ── 小组打分状态：打分后锁定，点击「修改」才可重新编辑，避免重复打分 ──
const groupScores = reactive({});
const savedScores = reactive({});
const editingScore = reactive({});

// 从已加载的小组数据回填已有分数（页面刷新后也能看到已打分状态）
const initScoresFromGroups = () => {
  for (const g of involvedGroups.value) {
    if (g.score != null && savedScores[g.id] === undefined) {
      savedScores[g.id] = g.score;
      groupScores[g.id] = g.score;
    }
  }
};
watch(involvedGroups, initScoresFromGroups, { immediate: true });

const isScoreLocked = (gid) => savedScores[gid] !== undefined && !editingScore[gid];
const unlockScore = (gid) => { editingScore[gid] = true; };

const handleScore = async (groupId, groupName) => {
  const v = Number(groupScores[groupId]);
  if (!groupScores[groupId] || v < 0 || v > 100) {
    toast.error('请输入 0–100 之间的分数');
    return;
  }
  try {
    await http.put(`/groups/${groupId}`, { score: v });
    savedScores[groupId] = v;
    editingScore[groupId] = false; // 重新锁定，防止重复打分
    await refreshGroups();
    toast.success(`已为「${groupName}」打分 ${v} 分`);
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

// ── 提交批阅：打回（学生可重做，可填写打回原因）──
const handleReject = async (sub, feedback = '') => {
  try {
    await http.patch(`/tasks/submissions/${sub.id}/review`, {
      status: '已打回',
      score: null,
      feedback: feedback || '',
    });
    await refreshTasks();
    toast.info(`已打回「${sub.author}」的提交，学生可修改后重做`);
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

// ── 子任务维护 ──
const createSubtask = async ({ name, groupId, groupName, assignee, deadline, difficulty }) => {
  if (!name) {
    toast.error('子任务名称不能为空');
    return null;
  }
  try {
    const res = await http.post(`/tasks/${taskId}/subtasks`, {
      name, groupId, groupName, assignee, deadline, difficulty,
    });
    await refreshTasks();
    toast.success(`子任务「${name}」创建成功`);
    return res?.data ?? null;
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
    return null;
  }
};

const deleteSubtask = async (subId) => {
  try {
    await http.delete(`/tasks/subtasks/${subId}`);
    await refreshTasks();
    toast.success('子任务已删除');
  } catch (e) {
    toast.error(e?.response?.data?.message || e?.message || '操作失败');
  }
};

// ── 提交情况：小组折叠、展开的子任务、文件预览 ──
const collapsedGroupIds = ref(new Set());
const expandedSubIds = ref(new Set());
const previewFile = ref(null);

const toggleGroup = (id) => {
  const next = new Set(collapsedGroupIds.value);
  next.has(id) ? next.delete(id) : next.add(id);
  collapsedGroupIds.value = next;
};

const toggleSub = (id) => {
  const n = new Set(expandedSubIds.value);
  n.has(id) ? n.delete(id) : n.add(id);
  expandedSubIds.value = n;
};

// 切换 Tab 时重置面板局部状态（等价于原页面子组件卸载）
watch(activeTab, () => {
  previewFile.value = null;
  expandedSubIds.value = new Set();
});

// ── 互评 - 按小组 ──
const peerGroupId = ref(involvedGroupIds.value[0] ?? '');
const peerDataForTask = computed(() => taskPeerReviewData[taskId ?? 'T001'] ?? []);
const selectedPeerGroup = computed(
  () => peerDataForTask.value.find((g) => g.groupId === peerGroupId.value) ?? peerDataForTask.value[0],
);

// ── 统计 - 按小组 ──
const statsGroupId = ref(involvedGroupIds.value[0] ?? '');
const analyticsForTask = computed(() => taskGroupAnalytics[taskId ?? 'T001'] ?? []);
const selectedStatsGroup = computed(
  () => analyticsForTask.value.find((g) => g.groupId === statsGroupId.value) ?? analyticsForTask.value[0],
);

const statCards = computed(() => {
  const g = selectedStatsGroup.value;
  if (!g) return [];
  const subs = confirmedSubTasks[`${taskId}--${g.groupId}`] ?? [];
  return [
    { label: '完成率', value: `${g.completionRate}%` },
    { label: '子任务数', value: subs.length },
    { label: '已提交', value: subs.filter((s) => s.submissions.length > 0).length },
  ];
});

const participationOption = computed(() => {
  const trend = selectedStatsGroup.value?.participationTrend ?? [];
  return barOption({
    categories: trend.map((v, i) => `W${i + 1}`),
    series: [{ name: '参与度', data: trend, color: COLORS.primary }],
    yMax: 100,
  });
});
</script>
