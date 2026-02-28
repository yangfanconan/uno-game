/**
 * UNO 积分结算模块
 * 负责：积分计算、战绩存储、数据统计
 */
var UNO = UNO || {};

UNO.Score = (function() {
    'use strict';

    // 存储键名
    var STORAGE_KEY = 'uno_records';

    // 战绩数据
    var records = {
        totalGames: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        totalScore: 0,
        highScore: 0,
        games: []
    };

    // 初始化
    function init() {
        loadRecords();
        console.log('UNO Score initialized');
    }

    // 加载战绩
    function loadRecords() {
        try {
            var data = null;
            
            // 尝试 Cordova Storage
            if (window.localStorage) {
                data = localStorage.getItem(STORAGE_KEY);
            }

            if (data) {
                records = JSON.parse(data);
            }
        } catch (e) {
            console.warn('加载战绩失败:', e);
            records = getDefaultRecords();
        }
    }

    // 获取默认战绩
    function getDefaultRecords() {
        return {
            totalGames: 0,
            wins: 0,
            losses: 0,
            draws: 0,
            totalScore: 0,
            highScore: 0,
            games: []
        };
    }

    // 保存战绩
    function saveRecords() {
        try {
            if (window.localStorage) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
            }
        } catch (e) {
            console.warn('保存战绩失败:', e);
        }
    }

    // 保存游戏结果
    function saveResult(isWin, score) {
        records.totalGames++;
        
        if (isWin) {
            records.wins++;
            records.totalScore += score;
            
            if (score > records.highScore) {
                records.highScore = score;
            }
        } else {
            records.losses++;
        }

        // 记录最近游戏
        records.games.unshift({
            date: new Date().toISOString(),
            isWin: isWin,
            score: isWin ? score : 0
        });

        // 保留最近 50 局
        if (records.games.length > 50) {
            records.games = records.games.slice(0, 50);
        }

        saveRecords();
    }

    // 获取战绩
    function getRecords() {
        return {
            totalGames: records.totalGames,
            wins: records.wins,
            losses: records.losses,
            draws: records.draws,
            totalScore: records.totalScore,
            highScore: records.highScore,
            winRate: records.totalGames > 0 ? 
                Math.round(records.wins / records.totalGames * 100) : 0
        };
    }

    // 获取胜率
    function getWinRate() {
        if (records.totalGames === 0) return 0;
        return Math.round(records.wins / records.totalGames * 100);
    }

    // 清空战绩
    function clearRecords() {
        records = getDefaultRecords();
        saveRecords();
    }

    // 获取最近游戏
    function getRecentGames(limit) {
        limit = limit || 10;
        return records.games.slice(0, limit);
    }

    // 格式化日期
    function formatDate(dateStr) {
        var date = new Date(dateStr);
        var month = date.getMonth() + 1;
        var day = date.getDate();
        var hour = date.getHours();
        var minute = date.getMinutes();
        
        return month + '/' + day + ' ' + 
               (hour < 10 ? '0' : '') + hour + ':' +
               (minute < 10 ? '0' : '') + minute;
    }

    // 获取统计信息
    function getStats() {
        return {
            totalGames: records.totalGames,
            wins: records.wins,
            losses: records.losses,
            winRate: getWinRate(),
            totalScore: records.totalScore,
            avgScore: records.wins > 0 ? 
                Math.round(records.totalScore / records.wins) : 0,
            highScore: records.highScore
        };
    }

    // 导出战绩
    function exportRecords() {
        return JSON.stringify(records, null, 2);
    }

    // 导入战绩
    function importRecords(jsonStr) {
        try {
            var data = JSON.parse(jsonStr);
            if (validateRecords(data)) {
                records = data;
                saveRecords();
                return true;
            }
        } catch (e) {
            console.error('导入战绩失败:', e);
        }
        return false;
    }

    // 验证战绩数据
    function validateRecords(data) {
        return data && 
               typeof data.totalGames === 'number' &&
               typeof data.wins === 'number' &&
               typeof data.totalScore === 'number';
    }

    // 公开接口
    return {
        init: init,
        saveResult: saveResult,
        getRecords: getRecords,
        getWinRate: getWinRate,
        clearRecords: clearRecords,
        getRecentGames: getRecentGames,
        formatDate: formatDate,
        getStats: getStats,
        exportRecords: exportRecords,
        importRecords: importRecords
    };
})();
