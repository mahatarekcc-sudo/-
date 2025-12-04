// البيانات
const governoratesList = [
    "القاهرة", "الإسكندرية", "بورسعيد", "السويس", "دمياط", "الدقهلية", "الشرقية",
    "القليوبية", "كفر الشيخ", "الغربية", "المنوفية", "البحيرة", "الإسماعيلية",
    "الجيزة", "بني سويف", "الفيوم", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر",
    "أسوان", "البحر الأحمر", "الوادي الجديد", "مطروح", "شمال سيناء", "جنوب سيناء"
];

const committeesList = [
    "لجنة الصحة", "لجنة التعليم", "لجنة الشؤون الاقتصادية", "لجنة الشؤون الاجتماعية",
    "لجنة الشؤون العربية والدولية", "لجنة الشؤون الدستورية والتشريعية", "لجنة الدفاع والأمن القومي",
    "لجنة الإسكان والمرافق", "لجنة النقل والمواصلات", "لجنة الزراعة والري", 
    "لجنة الثقافة والإعلام", "لجنة الشباب والرياضة", "لجنة حقوق الإنسان", "لجنة الشئون المالية"
];

// تحميل البيانات المحفوظة
let registrants = JSON.parse(localStorage.getItem('senateRegistrants')) || [];
let committeeCounts = JSON.parse(localStorage.getItem('senateCommitteeCounts')) || {};

// تهيئة العدادات
function initializeCounts() {
    let needsInit = false;
    
    governoratesList.forEach(gov => {
        if (!committeeCounts[gov]) {
            committeeCounts[gov] = {};
            needsInit = true;
        }
        
        committeesList.forEach(committee => {
            if (!committeeCounts[gov][committee]) {
                committeeCounts[gov][committee] = 0;
                needsInit = true;
            }
        });
    });
    
    if (needsInit) {
        saveCounts();
    }
}

// حفظ البيانات
function saveRegistrants() {
    localStorage.setItem('senateRegistrants', JSON.stringify(registrants));
}

function saveCounts() {
    localStorage.setItem('senateCommitteeCounts', JSON.stringify(committeeCounts));
}

// عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    initializeCounts();
    
    // عناصر DOM
    const governorateSelect = document.getElementById('governorate');
    const committeeSelect = document.getElementById('committee');
    const registrationForm = document.getElementById('registrationForm');
    const submitBtn = document.getElementById('submitBtn');
    
    // تعبئة المحافظات
    governoratesList.forEach(gov => {
        const option = document.createElement('option');
        option.value = gov;
        option.textContent = gov;
        governorateSelect.appendChild(option);
    });
    
    // تعبئة اللجان
    committeesList.forEach(committee => {
        const option = document.createElement('option');
        option.value = committee;
        option.textContent = committee;
        committeeSelect.appendChild(option);
    });
    
    // تحديث حالة اللجنة عند التغيير
    governorateSelect.addEventListener('change', updateCommitteeStatus);
    committeeSelect.addEventListener('change', updateCommitteeStatus);
    
    // معالجة التسجيل
    registrationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const governorate = governorateSelect.value;
        const committee = committeeSelect.value;
        
        // التحقق من البيانات
        if (!name) {
            showMessage('الرجاء إدخال الاسم الكامل', 'error');
            return;
        }
        
        if (!governorate) {
            showMessage('الرجاء اختيار المحافظة', 'error');
            return;
        }
        
        if (!committee) {
            showMessage('الرجاء اختيار اللجنة', 'error');
            return;
        }
        
        // التحقق من توفر المقاعد
        if (committeeCounts[governorate][committee] >= 4) {
            showMessage('عذراً، هذه اللجنة مكتملة في محافظتك. الرجاء اختيار لجنة أخرى.', 'error');
            return;
        }
        
        // تسجيل المستخدم
        const newRegistrant = {
            id: Date.now(),
            name: name,
            governorate: governorate,
            committee: committee,
            date: new Date().toISOString(),
            timestamp: Date.now()
        };
        
        registrants.push(newRegistrant);
        committeeCounts[governorate][committee]++;
        
        // حفظ البيانات
        saveRegistrants();
        saveCounts();
        
        // إظهار رسالة النجاح
        showMessage(`تم تسجيلك بنجاح! ${name} في ${committee} - ${governorate}`, 'success');
        
        // تحديث الواجهة
        updateCommitteeStatus();
        updateQuickStats();
        updateRecentRegistrants();
        
        // إعادة تعيين النموذج بعد 2 ثانية
        setTimeout(() => {
            document.getElementById('name').value = '';
            governorateSelect.value = '';
            committeeSelect.value = '';
            document.getElementById('statusMessage').textContent = 'اختر محافظة ولجنة لعرض الحالة';
            document.getElementById('progressBar').style.width = '0%';
            document.getElementById('currentCount').textContent = '0';
            document.getElementById('availableSeats').textContent = '4';
        }, 2000);
    });
    
    // التهيئة الأولية
    updateCommitteeStatus();
    updateQuickStats();
    updateRecentRegistrants();
});

// تحديث حالة اللجنة
function updateCommitteeStatus() {
    const governorate = document.getElementById('governorate').value;
    const committee = document.getElementById('committee').value;
    const statusMessage = document.getElementById('statusMessage');
    const progressBar = document.getElementById('progressBar');
    const currentCount = document.getElementById('currentCount');
    const availableSeats = document.getElementById('availableSeats');
    const submitBtn = document.getElementById('submitBtn');
    
    if (governorate && committee) {
        const count = committeeCounts[governorate][committee] || 0;
        const remaining = 4 - count;
        const percentage = (count / 4) * 100;
        
        currentCount.textContent = count;
        availableSeats.textContent = remaining;
        progressBar.style.width = percentage + '%';
        
        if (count >= 4) {
            statusMessage.innerHTML = `<span style="color: var(--danger);"><i class="fas fa-times-circle"></i> اللجنة مكتملة! الرجاء اختيار لجنة أخرى.</span>`;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-ban"></i> اللجنة مكتملة';
        } else {
            statusMessage.innerHTML = `<span style="color: var(--success);"><i class="fas fa-check-circle"></i> اللجنة متاحة. ${remaining} مقاعد متبقية.</span>`;
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> إرسال التسجيل';
        }
    } else {
        statusMessage.textContent = 'اختر محافظة ولجنة لعرض الحالة';
        progressBar.style.width = '0%';
        currentCount.textContent = '0';
        availableSeats.textContent = '4';
    }
}

// تحديث الإحصائيات
function updateQuickStats() {
    const totalRegistrants = registrants.length;
    let completedCommittees = 0;
    let totalCommittees = governoratesList.length * committeesList.length;
    
    // حساب اللجان المكتملة
    governoratesList.forEach(gov => {
        committeesList.forEach(committee => {
            if (committeeCounts[gov] && committeeCounts[gov][committee] >= 4) {
                completedCommittees++;
            }
        });
    });
    
    document.getElementById('totalRegistrants').textContent = totalRegistrants;
    document.getElementById('completedCommittees').textContent = completedCommittees;
    document.getElementById('availableCommittees').textContent = totalCommittees - completedCommittees;
}

// تحديث آخر المسجلين
function updateRecentRegistrants() {
    const container = document.getElementById('recentRegistrants');
    
    if (registrants.length === 0) {
        container.innerHTML = '<p>لا يوجد مسجلين حتى الآن</p>';
        return;
    }
    
    // أخذ آخر 5 مسجلين
    const recent = registrants.slice(-5).reverse();
    let html = '';
    
    recent.forEach(registrant => {
        const timeAgo = getTimeAgo(registrant.timestamp);
        html += `
            <div style="padding: 10px 0; border-bottom: 1px solid #eee;">
                <div><strong>${registrant.name}</strong></div>
                <div style="font-size: 14px; color: #666;">
                    ${registrant.committee} - ${registrant.governorate}
                </div>
                <div style="font-size: 12px; color: #999;">${timeAgo}</div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// حساب الوقت المنقضي
function getTimeAgo(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'الآن';
    if (minutes < 60) return `قبل ${minutes} دقيقة`;
    if (hours < 24) return `قبل ${hours} ساعة`;
    return `قبل ${days} يوم`;
}

// عرض الرسائل
function showMessage(text, type) {
    const container = document.getElementById('messageContainer');
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    const alertClass = type === 'success' ? 'alert-success' : 'alert-error';
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `alert ${alertClass} success-animation`;
    messageDiv.innerHTML = `
        <i class="fas ${icon}"></i>
        <div>${text}</div>
    `;
    
    container.innerHTML = '';
    container.appendChild(messageDiv);
    
    // إزالة الرسالة بعد 5 ثواني
    setTimeout(() => {
        messageDiv.style.opacity = '0';
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 300);
    }, 5000);
}

// وظائف المساعدة
function showHelp() {
    document.getElementById('helpModal').style.display = 'flex';
}

function closeHelp() {
    document.getElementById('helpModal').style.display = 'none';
}

function showContact() {
    alert('للاستفسارات والشكاوى:\nالبريد الإلكتروني: senate.registration@example.com\nالهاتف: 1234567890');
}

function showPrivacy() {
    alert('سياسة الخصوصية:\nبياناتك محفوظة بشكل آمن ولا يتم مشاركتها مع أي جهة خارجية.\nيتم استخدام البيانات لأغراض التسجيل في اللجان فقط.');
}