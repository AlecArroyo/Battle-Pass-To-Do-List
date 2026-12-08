import React, { useState, useEffect } from 'react';
import { storage } from './services/storage';

import { AppIcon } from './components/AppIcon';
import { PassRail } from './components/PassRail';
import { HeadlineBlock } from './components/HeadlineBlock';
import { PrizeBoard } from './components/PrizeBoard';
import { EditorialBoard } from './components/EditorialBoard';
import { Classifieds } from './components/Classifieds';
import { StreaksBoard } from './components/StreaksBoard';
import { CenterPassSkeleton, RightPanelSkeleton } from './components/Skeletons';
import { MissionRewardPopup } from './components/MissionRewardPopup';
import { ToastLayer } from './components/ToastLayer';

import { PassModal } from './components/Modals/PassModal';
import { MissionModal } from './components/Modals/MissionModal';
import { LevelUpModal } from './components/Modals/LevelUpModal';
import { StreakModal } from './components/Modals/StreakModal';
import { ConfirmModal } from './components/Modals/ConfirmModal';

export default function App() {
  const [activeView, setActiveView] = useState('passes');
  const [passes, setPasses] = useState([]);
  const [streaks, setStreaks] = useState([]);
  const [activePassId, setActivePassId] = useState(null);
  const [carouselPage, setCarouselPage] = useState(1);
  const [toasts, setToasts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modales
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [editingPass, setEditingPass] = useState(null);
  const [missionModalOpen, setMissionModalOpen] = useState(false);
  const [levelUpPass, setLevelUpPass] = useState(null);
  const [missionReward, setMissionReward] = useState(null);
  const [starAnim, setStarAnim] = useState(null);
  const [streakModalOpen, setStreakModalOpen] = useState(false);
  const [editingStreak, setEditingStreak] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      storage.getBattlePasses(),
      storage.getStreaks().catch(() => []),
    ])
      .then(([list, streakList]) => {
        setPasses(list);
        setStreaks(streakList);
        if (list[0]) {
          setActivePassId(list[0].id);
          const maxStart = Math.max(1, (list[0].maxLevel || 20) - 3);
          setCarouselPage(Math.min(Math.max(1, list[0].currentLevel || 1), maxStart));
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const activePass = passes.find((p) => p.id === activePassId);

  const addToast = (title, message, icon = 'notifications', type = '') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, title, message, icon, type, leaving: false }]);
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, leaving: true } : t))
      );
    }, 2650);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3050);
  };

  const updateLocalPass = (updated) => {
    setPasses((prev) => {
      const idx = prev.findIndex((p) => p.id === updated.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, updated];
    });
  };

  const triggerMissionCelebration = (missionBefore, updatedPass, prevLvl, prevStars) => {
    if (!missionBefore) return;
    const missionAfter = (updatedPass.missions || []).find((m) => m.id === missionBefore.id);
    if (!missionBefore.completed && missionAfter?.completed) {
      setStarAnim({
        passId: updatedPass.id,
        fromLevel: prevLvl,
        fromStars: prevStars,
        toLevel: updatedPass.currentLevel,
        toStars: updatedPass.currentStars,
        starsPerLevel: updatedPass.starsPerLevel,
        phase: 'hold',
        levelUpAfter: updatedPass.currentLevel > prevLvl ? updatedPass : null,
      });
      setMissionReward({
        id: crypto.randomUUID(),
        title: missionBefore.title,
        stars: missionBefore.starsValue || 1,
        level: updatedPass.currentLevel,
        currentStars: updatedPass.currentStars,
        starsPerLevel: updatedPass.starsPerLevel,
      });
    }
  };

  const handleCloseMissionReward = () => {
    setMissionReward(null);
    setStarAnim((prev) => (prev ? { ...prev, phase: 'animate' } : null));
  };

  const handleStarAnimComplete = () => {
    setStarAnim((prev) => {
      if (prev?.levelUpAfter) {
        setLevelUpPass(prev.levelUpAfter);
      }
      return null;
    });
  };

  const handleCompleteMission = async (missionId) => {
    if (!activePass) return;
    const prevLvl = activePass.currentLevel;
    const prevStars = activePass.currentStars;
    const missionBefore = (activePass.missions || []).find((m) => m.id === missionId);
    const updated = await storage.completeMission(activePass.id, missionId);
    updateLocalPass(updated);
    triggerMissionCelebration(missionBefore, updated, prevLvl, prevStars);
  };

  const handleIncrementMission = async (missionId) => {
    if (!activePass) return;
    const prevLvl = activePass.currentLevel;
    const prevStars = activePass.currentStars;
    const missionBefore = (activePass.missions || []).find((m) => m.id === missionId);
    const updated = await storage.incrementMission(activePass.id, missionId, 1);
    updateLocalPass(updated);
    triggerMissionCelebration(missionBefore, updated, prevLvl, prevStars);
  };

  const handleDeleteMission = (missionId) => {
    if (!activePass) return;
    const mission = (activePass.missions || []).find((m) => m.id === missionId);
    setConfirmState({
      icon: 'delete',
      tone: 'danger',
      title: '¿Retirar esta misión?',
      description: mission
        ? `Se eliminará «${mission.title}» de este pase.`
        : 'Esta acción no se puede deshacer.',
      confirmLabel: 'Retirar misión',
      onConfirm: async () => {
        const updated = await storage.deleteMission(activePass.id, missionId);
        updateLocalPass(updated);
        setConfirmState(null);
      },
    });
  };

  const handleClaimReward = async (level) => {
    const reward = (activePass.rewards || []).find((r) => r.level === Number(level));
    const updated = await storage.claimReward(activePass.id, level);
    updateLocalPass(updated);
    if (reward) {
      addToast('Premio reclamado', `Obtuviste: ${reward.name}`, reward.icon || 'redeem', 'bulletin--reward');
    }
  };

  const handleMoveMissionToSlot = async (missionId, targetSlot) => {
    if (!activePass) return;
    const dragged = activePass.missions.find((m) => m.id === missionId);
    if (!dragged || Number(dragged.orden) === targetSlot) return;

    const previousSlot = Number(dragged.orden) || 0;
    const existing =
      targetSlot > 0
        ? activePass.missions.find(
            (m) => !m.completed && Number(m.orden) === targetSlot && m.id !== missionId
          )
        : null;

    // 1. Actualización optimista inmediata para que la animación FLIP se dispare al instante
    const snapshot = activePass;
    const optimisticPass = {
      ...activePass,
      missions: activePass.missions.map((m) => {
        if (m.id === missionId) return { ...m, orden: targetSlot };
        if (existing && m.id === existing.id) return { ...m, orden: previousSlot };
        return m;
      }),
    };
    updateLocalPass(optimisticPass);

    addToast(
      'Prioridad actualizada',
      targetSlot > 0
        ? `«${dragged.title}» colocada en Casilla #${targetSlot}`
        : `«${dragged.title}» movida a espera`,
      'swap_horiz'
    );

    // 2. Persistir en segundo plano en MongoDB
    try {
      if (existing) {
        await storage.updateMission(activePass.id, existing.id, {
          ...existing,
          orden: previousSlot,
        });
      }
      const updated = await storage.updateMission(activePass.id, missionId, {
        ...dragged,
        orden: targetSlot,
      });
      updateLocalPass(updated);
    } catch {
      updateLocalPass(snapshot);
    }
  };

  const updateLocalStreak = (saved) => {
    setStreaks((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  const handleCheckInStreak = async (streakId) => {
    const updated = await storage.checkInStreak(streakId);
    updateLocalStreak(updated);
    addToast(
      'Racha al día',
      `${updated.title}: ${updated.currentStreak} ${updated.currentStreak === 1 ? 'día' : 'días'}`,
      updated.icon || 'local_fire_department'
    );
  };

  const handleResetStreak = (streak) => {
    setConfirmState({
      icon: 'restart_alt',
      tone: 'orange',
      title: '¿Reiniciar esta racha?',
      description: `«${streak.title}» volverá a 0 días, pero tu récord de ${streak.bestStreak} ${streak.bestStreak === 1 ? 'día' : 'días'} se conservará.`,
      confirmLabel: 'Reiniciar racha',
      onConfirm: async () => {
        const updated = await storage.resetStreak(streak.id);
        updateLocalStreak(updated);
        setConfirmState(null);
        addToast('Racha reiniciada', `«${updated.title}» volvió a 0.`, 'restart_alt');
      },
    });
  };

  const handleDeleteStreak = (streakId) => {
    const target = streaks.find((s) => s.id === streakId);
    setConfirmState({
      icon: 'delete',
      tone: 'danger',
      title: '¿Eliminar este streak?',
      description: target
        ? `Se borrará «${target.title}» y su historial de forma permanente.`
        : 'Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar streak',
      onConfirm: async () => {
        await storage.deleteStreak(streakId);
        setStreaks((prev) => prev.filter((s) => s.id !== streakId));
        setConfirmState(null);
      },
    });
  };

  return (
    <>
      <div className="space-backdrop" aria-hidden="true" />

      <div className={`app-shell ${activeView === 'streaks' ? 'is-streaks-view' : ''}`}>
        <PassRail
          passes={passes}
          activePassId={activePassId}
          activeView={activeView}
          streaks={streaks}
          isLoading={isLoading}
          onChangeView={setActiveView}
          onSelectPass={(id) => {
            setStarAnim(null);
            setActivePassId(id);
            const p = passes.find((x) => x.id === id);
            if (p) {
              const maxStart = Math.max(1, (p.maxLevel || 20) - 3);
              setCarouselPage(Math.min(Math.max(1, p.currentLevel || 1), maxStart));
            }
          }}
          onNewPass={() => {
            setEditingPass(null);
            setPassModalOpen(true);
          }}
        />

        {activeView === 'streaks' ? (
          <main className="center-column">
            <StreaksBoard
              streaks={streaks}
              isLoading={isLoading}
              onNewStreak={() => {
                setEditingStreak(null);
                setStreakModalOpen(true);
              }}
              onEditStreak={(streak) => {
                setEditingStreak(streak);
                setStreakModalOpen(true);
              }}
              onDeleteStreak={handleDeleteStreak}
              onCheckInStreak={handleCheckInStreak}
              onResetStreak={handleResetStreak}
            />
          </main>
        ) : isLoading ? (
          <>
            <CenterPassSkeleton />
            <RightPanelSkeleton />
          </>
        ) : (
          <>
            <main className="center-column">
              {!activePass ? (
                <div className="state-box">
                  <AppIcon name="stars" filled size={40} style={{ color: 'var(--blue-soft)' }} />
                  <h2>Sin pase activo</h2>
                  <p>Crea o selecciona un pase de batalla para comenzar tu progreso.</p>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => setPassModalOpen(true)}
                  >
                    <AppIcon name="add" size={16} />
                    <span>Crear primer pase</span>
                  </button>
                </div>
              ) : (
                <>
                  <HeadlineBlock
                    pass={activePass}
                    starAnim={starAnim}
                    onStarAnimComplete={handleStarAnimComplete}
                    onEdit={() => {
                      setEditingPass(activePass);
                      setPassModalOpen(true);
                    }}
                    onDelete={() => {
                      const passToDelete = activePass;
                      setConfirmState({
                        icon: 'delete_forever',
                        tone: 'danger',
                        title: '¿Eliminar pase de batalla?',
                        description: `Se eliminará «${passToDelete.name}» junto con todas sus misiones y recompensas.`,
                        confirmLabel: 'Eliminar pase',
                        onConfirm: async () => {
                          await storage.deleteBattlePass(passToDelete.id);
                          const remaining = passes.filter((p) => p.id !== passToDelete.id);
                          setPasses(remaining);
                          setActivePassId(remaining[0]?.id || null);
                          setConfirmState(null);
                        },
                      });
                    }}
                  />

                  <PrizeBoard
                    pass={activePass}
                    page={carouselPage}
                    setPage={setCarouselPage}
                    onClaimReward={handleClaimReward}
                  />

                  <EditorialBoard
                    pass={activePass}
                    missions={activePass.missions || []}
                    onNewMission={() => setMissionModalOpen(true)}
                    onComplete={handleCompleteMission}
                    onIncrement={handleIncrementMission}
                    onDelete={handleDeleteMission}
                    onDropToSlot={handleMoveMissionToSlot}
                  />
                </>
              )}
            </main>

            <aside className="right-panel">
              <StreaksBoard
                streaks={streaks}
                isLoading={isLoading}
                compact
                onNewStreak={() => {
                  setEditingStreak(null);
                  setStreakModalOpen(true);
                }}
                onEditStreak={(streak) => {
                  setEditingStreak(streak);
                  setStreakModalOpen(true);
                }}
                onDeleteStreak={handleDeleteStreak}
                onCheckInStreak={handleCheckInStreak}
                onResetStreak={handleResetStreak}
                onOpenFullView={() => setActiveView('streaks')}
              />

              {activePass && (
                <>
                  <div className="sidebar-divider" />
                  <Classifieds
                    missions={activePass.missions || []}
                    onComplete={handleCompleteMission}
                    onIncrement={handleIncrementMission}
                    onDelete={handleDeleteMission}
                    onDropToUnassigned={(id) => handleMoveMissionToSlot(id, 0)}
                  />
                </>
              )}
            </aside>
          </>
        )}
      </div>

      {/* Modales */}
      {passModalOpen && (
        <PassModal
          pass={editingPass}
          onClose={() => setPassModalOpen(false)}
          onSave={(saved) => {
            updateLocalPass(saved);
            if (!editingPass) setActivePassId(saved.id);
            setPassModalOpen(false);
          }}
        />
      )}

      {missionModalOpen && activePass && (
        <MissionModal
          passId={activePass.id}
          onClose={() => setMissionModalOpen(false)}
          onSave={(updatedPass) => {
            updateLocalPass(updatedPass);
            setMissionModalOpen(false);
          }}
        />
      )}

      {streakModalOpen && (
        <StreakModal
          streak={editingStreak}
          onClose={() => setStreakModalOpen(false)}
          onSave={(saved) => {
            updateLocalStreak(saved);
            setStreakModalOpen(false);
            addToast(
              editingStreak ? 'Streak actualizado' : 'Nuevo streak creado',
              saved.title,
              saved.icon || 'local_fire_department'
            );
          }}
        />
      )}

      {levelUpPass && (
        <LevelUpModal
          pass={levelUpPass}
          onClose={() => setLevelUpPass(null)}
        />
      )}

      {missionReward && (
        <MissionRewardPopup
          key={missionReward.id}
          reward={missionReward}
          onClose={handleCloseMissionReward}
        />
      )}

      {confirmState && (
        <ConfirmModal
          {...confirmState}
          onCancel={() => setConfirmState(null)}
        />
      )}

      <ToastLayer toasts={toasts} />
    </>
  );
}
