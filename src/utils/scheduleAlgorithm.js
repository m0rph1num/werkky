const SHIFT_TYPES = {
  DAY: "day",
  NIGHT: "night",
  OFF: "off",
};

export function generateSchedule({
  employees,
  wishes,
  forbiddenDays,
  currentMonth,
  maxConsecutiveWork = 5,
  maxConsecutiveOff = 3,
}) {
  const monthNames = {
    Январь: 0,
    Февраль: 1,
    Март: 2,
    Апрель: 3,
    Май: 4,
    Июнь: 5,
    Июль: 6,
    Август: 7,
    Сентябрь: 8,
    Октябрь: 9,
    Ноябрь: 10,
    Декабрь: 11,
  };
  const parts = currentMonth.split(" ");
  const monthName = parts[0];
  const year = parts.length > 1 ? parseInt(parts[1], 10) : 2026;
  const monthIndex = monthNames[monthName];
  if (monthIndex === undefined) throw new Error(`Неизвестный месяц: ${monthName}`);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const weekdayNames = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const dates = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, monthIndex, d);
    dates.push({
      day: d,
      date: `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
      weekday: weekdayNames[dateObj.getDay()],
    });
  }

  const workingDays = dates.filter((d) => !forbiddenDays.includes(d.weekday));
  const workingDayIndices = workingDays.map((wd) => dates.findIndex((d) => d.date === wd.date));

  const forcedShift = {};
  const forcedOff = {};
  const onlyDay = {};
  const onlyNight = {};

  employees.forEach((e) => {
    forcedShift[e.id] = {};
    forcedOff[e.id] = new Set();
    onlyDay[e.id] = new Set();
    onlyNight[e.id] = new Set();
  });

  wishes.forEach((w) => {
    const emp = w.employeeId;
    const start = new Date(w.startDate);
    const end = new Date(w.endDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split("T")[0];
      if (!dates.some((dt) => dt.date === dateStr)) continue;

      switch (w.shiftType) {
        case "day":
        case "night":
          forcedShift[emp][dateStr] = w.shiftType;
          break;
        case "off":
          forcedOff[emp].add(dateStr);
          break;
        case "only_day":
          onlyDay[emp].add(dateStr);
          break;
        case "only_night":
          onlyNight[emp].add(dateStr);
          break;
      }
    }
  });

  const activeEmployees = employees.filter((emp) => {
    const offSet = forcedOff[emp.id];
    return offSet.size !== dates.length;
  });

  const totalSlots = workingDays.length * 4;
  const targetPerEmployee = activeEmployees.length > 0 ? Math.ceil(totalSlots / activeEmployees.length) : 0;

  const schedule = {};
  const stats = {};

  employees.forEach((emp) => {
    stats[emp.id] = { total: 0, day: 0, night: 0, lastShiftType: null, lastShiftDate: null };
  });

  const getShift = (empId, date) => schedule[`${empId}-${date}`] || null;
  const setShift = (empId, date, shift) => {
    schedule[`${empId}-${date}`] = shift;
  };

  // Применяем forced смены
  for (const emp of employees) {
    for (const [dateStr, shiftType] of Object.entries(forcedShift[emp.id])) {
      const dateObj = dates.find((d) => d.date === dateStr);
      if (!dateObj || forbiddenDays.includes(dateObj.weekday)) continue;
      if (getShift(emp.id, dateStr)) continue;
      setShift(emp.id, dateStr, shiftType);
      stats[emp.id].total++;
      stats[emp.id][shiftType]++;
      stats[emp.id].lastShiftType = shiftType;
    }
  }

  // Применяем forced выходные
  for (const emp of employees) {
    for (const dateStr of forcedOff[emp.id]) {
      if (!getShift(emp.id, dateStr)) {
        setShift(emp.id, dateStr, "off");
      }
    }
  }

  const canWorkDay = (empId, dayIndex) => {
    const date = dates[dayIndex].date;
    if (getShift(empId, date)) return false;
    if (forbiddenDays.includes(dates[dayIndex].weekday)) return false;
    if (onlyNight[empId].has(date)) return false;
    if (dayIndex > 0) {
      const prevShift = getShift(empId, dates[dayIndex - 1].date);
      if (prevShift === "night") return false;
    }
    return true;
  };

  const canWorkNight = (empId, dayIndex) => {
    const date = dates[dayIndex].date;
    if (getShift(empId, date)) return false;
    if (forbiddenDays.includes(dates[dayIndex].weekday)) return false;
    if (onlyDay[empId].has(date)) return false;
    return true;
  };

  const getWorkStreak = (empId, dayIndex) => {
    let workStreak = 0;
    for (let i = dayIndex - 1; i >= 0; i--) {
      const shift = getShift(empId, dates[i].date);
      if (shift === "day" || shift === "night") workStreak++;
      else break;
    }
    return workStreak;
  };

  const getOffStreak = (empId, dayIndex) => {
    let offStreak = 0;
    for (let i = dayIndex - 1; i >= 0; i--) {
      const shift = getShift(empId, dates[i].date);
      if (shift === "off") offStreak++;
      else break;
    }
    return offStreak;
  };

  // Основной цикл распределения смен (увеличил количество проходов)
  for (let pass = 0; pass < 30; pass++) {
    for (const dayIdx of workingDayIndices) {
      const date = dates[dayIdx].date;

      let filledDay = 0,
        filledNight = 0;
      for (const emp of employees) {
        if (getShift(emp.id, date) === "day") filledDay++;
        if (getShift(emp.id, date) === "night") filledNight++;
      }

      const neededDay = 2 - filledDay;
      const neededNight = 2 - filledNight;

      if (neededDay > 0) {
        const candidates = [];
        for (const emp of activeEmployees) {
          if (!canWorkDay(emp.id, dayIdx)) continue;
          const workStreak = getWorkStreak(emp.id, dayIdx);
          if (workStreak + 1 > maxConsecutiveWork) continue;
          const offStreak = getOffStreak(emp.id, dayIdx);
          if (offStreak >= maxConsecutiveOff) continue;
          candidates.push({ emp, total: stats[emp.id].total, day: stats[emp.id].day, offStreak });
        }
        if (candidates.length === 0 && neededDay > 0) {
          for (const emp of activeEmployees) {
            if (!canWorkDay(emp.id, dayIdx)) continue;
            const workStreak = getWorkStreak(emp.id, dayIdx);
            if (workStreak + 1 > maxConsecutiveWork) continue;
            candidates.push({ emp, total: stats[emp.id].total, day: stats[emp.id].day, offStreak: -1 });
          }
        }
        candidates.sort((a, b) => {
          if (a.offStreak !== b.offStreak) return b.offStreak - a.offStreak;
          if (a.total !== b.total) return a.total - b.total;
          return a.day - b.day;
        });
        for (let i = 0; i < Math.min(neededDay, candidates.length); i++) {
          const chosen = candidates[i];
          setShift(chosen.emp.id, date, "day");
          stats[chosen.emp.id].total++;
          stats[chosen.emp.id].day++;
          stats[chosen.emp.id].lastShiftType = "day";
        }
      }

      if (neededNight > 0) {
        const candidates = [];
        for (const emp of activeEmployees) {
          if (!canWorkNight(emp.id, dayIdx)) continue;
          const workStreak = getWorkStreak(emp.id, dayIdx);
          if (workStreak + 1 > maxConsecutiveWork) continue;
          const offStreak = getOffStreak(emp.id, dayIdx);
          if (offStreak >= maxConsecutiveOff) continue;
          candidates.push({ emp, total: stats[emp.id].total, night: stats[emp.id].night, offStreak });
        }
        if (candidates.length === 0 && neededNight > 0) {
          for (const emp of activeEmployees) {
            if (!canWorkNight(emp.id, dayIdx)) continue;
            const workStreak = getWorkStreak(emp.id, dayIdx);
            if (workStreak + 1 > maxConsecutiveWork) continue;
            candidates.push({ emp, total: stats[emp.id].total, night: stats[emp.id].night, offStreak: -1 });
          }
        }
        candidates.sort((a, b) => {
          if (a.offStreak !== b.offStreak) return b.offStreak - a.offStreak;
          if (a.total !== b.total) return a.total - b.total;
          return a.night - b.night;
        });
        for (let i = 0; i < Math.min(neededNight, candidates.length); i++) {
          const chosen = candidates[i];
          setShift(chosen.emp.id, date, "night");
          stats[chosen.emp.id].total++;
          stats[chosen.emp.id].night++;
          stats[chosen.emp.id].lastShiftType = "night";
        }
      }
    }
  }

  // Умное заполнение оставшихся дней (off) с проверкой ограничений
  for (const emp of employees) {
    for (let i = 0; i < dates.length; i++) {
      const date = dates[i].date;
      if (!getShift(emp.id, date)) {
        // Проверяем цепочку выходных
        let offStreak = 1;
        for (let j = i - 1; j >= 0; j--) {
          if (getShift(emp.id, dates[j].date) === "off") offStreak++;
          else break;
        }

        // Если добавление off не нарушит лимит
        if (offStreak <= maxConsecutiveOff) {
          setShift(emp.id, date, "off");
        } else {
          // Пытаемся поставить day или night вместо off
          let placed = false;

          // Пробуем поставить day
          if (canWorkDay(emp.id, i)) {
            const workStreak = getWorkStreak(emp.id, i);
            if (workStreak + 1 <= maxConsecutiveWork) {
              setShift(emp.id, date, "day");
              stats[emp.id].total++;
              stats[emp.id].day++;
              placed = true;
            }
          }

          // Если day не подошёл, пробуем night
          if (!placed && canWorkNight(emp.id, i)) {
            const workStreak = getWorkStreak(emp.id, i);
            if (workStreak + 1 <= maxConsecutiveWork) {
              setShift(emp.id, date, "night");
              stats[emp.id].total++;
              stats[emp.id].night++;
              placed = true;
            }
          }

          // Если ничего не подошло — ставим off (нарушение будет зафиксировано)
          if (!placed) {
            setShift(emp.id, date, "off");
          }
        }
      }
    }
  }

  const report = { violations: [], summary: {} };
  let totalScheduled = 0;

  for (const d of workingDays) {
    let dayCount = 0,
      nightCount = 0;
    for (const emp of employees) {
      const s = getShift(emp.id, d.date);
      if (s === "day") dayCount++;
      if (s === "night") nightCount++;
    }
    if (dayCount !== 2) report.violations.push(`${d.date}: дневных смен ${dayCount} (должно быть 2)`);
    if (nightCount !== 2) report.violations.push(`${d.date}: ночных смен ${nightCount} (должно быть 2)`);
  }

  for (const emp of employees) {
    let dayCnt = 0,
      nightCnt = 0;
    for (const d of dates) {
      const s = getShift(emp.id, d.date);
      if (s === "day") dayCnt++;
      if (s === "night") nightCnt++;
    }
    totalScheduled += dayCnt + nightCnt;
  }

  for (const emp of employees) {
    for (let i = 0; i < dates.length - 1; i++) {
      const today = getShift(emp.id, dates[i].date);
      const tomorrow = getShift(emp.id, dates[i + 1].date);
      if (today === "night" && tomorrow === "day") {
        report.violations.push(`${emp.name}: после ночной ${dates[i].date} стоит дневная ${dates[i + 1].date}`);
      }
    }
  }

  // Проверка на количество выходных подряд (игнорируем forcedOff)
  for (const emp of activeEmployees) {
    let offSeq = 0;
    for (let i = 0; i < dates.length; i++) {
      const date = dates[i].date;
      const s = getShift(emp.id, date);
      if (s === "off") {
        // Проверяем, является ли этот off принудительным
        const isForcedOff = forcedOff[emp.id]?.has(date);
        if (!isForcedOff) {
          offSeq++;
          if (offSeq > maxConsecutiveOff) {
            report.violations.push(`${emp.name}: ${offSeq} выходных подряд`);
            offSeq = 0;
          }
        } else {
          // Сбрасываем счётчик для принудительных выходных
          offSeq = 0;
        }
      } else {
        offSeq = 0;
      }
    }
  }

  for (const emp of employees) {
    for (const d of dates) {
      const s = getShift(emp.id, d.date);
      if (onlyDay[emp.id].has(d.date) && s === "night") {
        report.violations.push(`${emp.name}: ${d.date} ночная при "только дневные"`);
      }
      if (onlyNight[emp.id].has(d.date) && s === "day") {
        report.violations.push(`${emp.name}: ${d.date} дневная при "только ночные"`);
      }
    }
  }

  report.summary = {
    totalSlotsNeeded: totalSlots,
    totalScheduled,
    activeEmployees: activeEmployees.length,
    targetPerEmployee,
    violationsCount: report.violations.length,
    status: report.violations.length === 0 ? "OK" : "VIOLATIONS_FOUND",
  };

  console.log("========== ОТЧЁТ ==========");
  console.log(`Статус: ${report.summary.status}`);
  console.log(`Смен: ${totalScheduled} из ${totalSlots}`);
  if (report.violations.length > 0) {
    report.violations.forEach((v) => console.log(`❌ ${v}`));
  }
  console.log("===========================");

  return { schedule, report };
}
