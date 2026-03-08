const app = {
    init() {
        // Simulate splash screen delay
        setTimeout(() => {
            this.showScreen('home-screen');
        }, 2000);
    },

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    },

    navigateTo(route) {
        if (route === 'translator') {
            this.showScreen('translator-screen');
        } else if (route === 'notes') {
            this.showClasses();
        } else {
            // For prototype demo purposes, show an alert for unimplemented screens
            alert(`Navigating to offline module: ${route.charAt(0).toUpperCase() + route.slice(1)}`);
        }
    },

    // --- Core Navigation ---
    navigateHome() {
        this.showScreen('home-screen');
        // Reset translator
        document.getElementById('source-text').value = '';
        document.getElementById('translation-result').style.display = 'none';
        this.currentClass = null;
        this.currentSubject = null;
    },

    // --- Notes Flow ---
    showClasses() {
        const grid = document.getElementById('class-grid');
        grid.innerHTML = '';
        
        offlineData.classes.forEach(cls => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.onclick = () => this.openClass(cls.id, cls.name);
            
            card.innerHTML = `
                <div class="icon-wrapper">
                    <i class="ph ph-books"></i>
                </div>
                <div class="title">${cls.name}</div>
            `;
            grid.appendChild(card);
        });
        
        this.showScreen('classes-screen');
    },

    openClass(classId, className) {
        this.currentClass = { id: classId, name: className };
        document.getElementById('current-class-title').innerText = `${className} Subjects`;
        
        const grid = document.getElementById('subject-grid');
        grid.innerHTML = '';
        
        const subjects = offlineData.subjects[classId] || offlineData.subjects['default'];
        
        subjects.forEach(sub => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.onclick = () => this.openSubject(sub.id, sub.name);
            
            card.innerHTML = `
                <div class="icon-wrapper">
                    <i class="${sub.icon}"></i>
                </div>
                <div class="title">${sub.name}</div>
            `;
            grid.appendChild(card);
        });
        
        this.showScreen('subjects-screen');
    },

    backToClasses() {
        this.currentClass = null;
        this.showScreen('classes-screen');
    },

    openSubject(subjectId, subjectName) {
        this.currentSubject = { id: subjectId, name: subjectName };
        document.getElementById('current-resource-header').innerText = subjectName;
        
        const grid = document.getElementById('resource-grid');
        grid.innerHTML = '';
        
        const resources = [
            { id: 'textbook', name: 'Text Book', icon: 'ph ph-book' },
            { id: 'studymaterial', name: 'Study Material', icon: 'ph ph-books' }
        ];

        resources.forEach(res => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.onclick = () => this.openResource(res.id, res.name);
            
            card.innerHTML = `
                <div class="icon-wrapper">
                    <i class="${res.icon}"></i>
                </div>
                <div class="title">${res.name}</div>
            `;
            grid.appendChild(card);
        });
        
        this.showScreen('resources-screen');
    },

    backToSubjects() {
        this.currentSubject = null;
        if (this.currentClass) {
            this.showScreen('subjects-screen');
        } else {
            this.showScreen('classes-screen');
        }
    },

    openResource(resourceId, resourceName) {
        this.currentResource = { id: resourceId, name: resourceName };
        
        // Directly open the PDF for the resource
        // In a real app, you would fetch the specific file path based on class + subject + resource
        let fileUrl = './pdfs/10th class/10_English_Textbook.pdf';
        
        // Example specific routing based on resource type
        if (resourceId === 'textbook') {
            if (this.currentClass.id === '10') {
                if (this.currentSubject.id === 'tel') {
                    fileUrl = `./pdfs/10th class/10_Telugu_Textbook.pdf`;
                } else if (this.currentSubject.id === 'eng') {
                    fileUrl = `./pdfs/10th class/10_English_Textbook.pdf`;
                } else {
                    fileUrl = `./pdfs/10th class/${this.currentClass.id}_${this.currentSubject.id}_textbook.pdf`;
                }
            } else {
                fileUrl = `./pdfs/${this.currentClass.id}_${this.currentSubject.id}_textbook.pdf`;
            }
        } else if (resourceId === 'studymaterial') {
            if (this.currentClass.id === '10') {
                if (this.currentSubject.id === 'tel') {
                    fileUrl = `./pdfs/10th class/10_Telugu_Studymaterial.pdf`;
                } else {
                    fileUrl = `./pdfs/10th class/${this.currentClass.id}_${this.currentSubject.id}_studymaterial.pdf`;
                }
            } else {
                fileUrl = `./pdfs/${this.currentClass.id}_${this.currentSubject.id}_studymaterial.pdf`;
            }
        }

        const pdfName = `${this.currentSubject.name} - ${resourceName}`;
        this.openPdf(pdfName, fileUrl);
    },

    backToResources() {
        this.currentResource = null;
        this.showScreen('resources-screen');
    },

    openPdf(pdfName, pdfFile) {
        document.getElementById('viewer-title').innerText = pdfName;
        // In a real app, this would be a local file URI (e.g. file:///data/notes.pdf)
        const fileUrl = pdfFile || './pdfs/10th class/10_English_Textbook.pdf';
        
        // Update the object data source
        document.getElementById('pdf-frame').data = fileUrl;
        
        // Update the fallback link just in case
        document.getElementById('pdf-fallback-link').href = fileUrl;
        
        this.showScreen('pdf-viewer-screen');
    },

    backToPdfList() {
        // Clear object to free memory
        document.getElementById('pdf-frame').data = '';
        this.showScreen('pdfs-screen');
    },

    translateText() {
        const text = document.getElementById('source-text').value.trim();
        if (!text) return;

        const targetLang = document.getElementById('lang-to').value;
        const resultContainer = document.getElementById('translation-result');
        const resultText = document.getElementById('translated-text');

        // Show loading state briefly
        resultText.innerText = "Translating offline...";
        resultContainer.style.display = 'block';

        // Mock offline dictionary translation
        setTimeout(() => {
            let translated = "";
            if (targetLang === 'te') {
                translated = `(Telugu translation) ${text}`; // Dummy translation
            } else if (targetLang === 'hi') {
                translated = `(Hindi translation) ${text}`; // Dummy translation
            }
            resultText.innerText = translated;
        }, 600);
    },

    copyTranslation() {
        const text = document.getElementById('translated-text').innerText;
        if (text && text !== "Translating offline...") {
            navigator.clipboard.writeText(text).then(() => {
                alert('Translation copied to clipboard!');
            }).catch(err => {
                console.error('Failed to copy: ', err);
            });
        }
    }
};

// --- Mock Offline Data ---
const offlineData = {
    classes: [
        { id: 'nursery', name: 'Nursery' },
        { id: 'lkg', name: 'LKG' },
        { id: 'ukg', name: 'UKG' },
        { id: '1', name: '1st Class' },
        { id: '2', name: '2nd Class' },
        { id: '3', name: '3rd Class' },
        { id: '4', name: '4th Class' },
        { id: '5', name: '5th Class' },
        { id: '6', name: '6th Class' },
        { id: '7', name: '7th Class' },
        { id: '8', name: '8th Class' },
        { id: '9', name: '9th Class' },
        { id: '10', name: '10th Class' },
        { id: '11', name: '11th Class (Inter 1st Yr)' },
        { id: '12', name: '12th Class (Inter 2nd Yr)' }
    ],
    subjects: {
        'default': [
            { id: 'math', name: 'Mathematics', icon: 'ph ph-calculator' },
            { id: 'sci', name: 'Science', icon: 'ph ph-flask' },
            { id: 'eng', name: 'English', icon: 'ph ph-book-open-text' },
            { id: 'soc', name: 'Social Studies', icon: 'ph ph-globe-hemisphere-east' },
            { id: 'tel', name: 'Telugu', icon: 'ph ph-translate' },
            { id: 'hin', name: 'Hindi', icon: 'ph ph-translate' }
        ],
        '11': [
            { id: 'math1a', name: 'Maths 1A', icon: 'ph ph-calculator' },
            { id: 'math1b', name: 'Maths 1B', icon: 'ph ph-calculator' },
            { id: 'phy', name: 'Physics', icon: 'ph ph-atom' },
            { id: 'chem', name: 'Chemistry', icon: 'ph ph-flask' },
            { id: 'bot', name: 'Botany', icon: 'ph ph-plant' },
            { id: 'zoo', name: 'Zoology', icon: 'ph ph-bug' }
        ],
        '12': [
            { id: 'math2a', name: 'Maths 2A', icon: 'ph ph-calculator' },
            { id: 'math2b', name: 'Maths 2B', icon: 'ph ph-calculator' },
            { id: 'phy', name: 'Physics', icon: 'ph ph-atom' },
            { id: 'chem', name: 'Chemistry', icon: 'ph ph-flask' },
            { id: 'bot', name: 'Botany', icon: 'ph ph-plant' },
            { id: 'zoo', name: 'Zoology', icon: 'ph ph-bug' }
        ]
    },
    chapters: {
        'default': [
            { id: 'ch1', title: 'Chapter 1: Full Notes', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch2', title: 'Chapter 2: Full Notes', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch3', title: 'Chapter 3: Full Notes', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch4', title: 'Chapter 4: Full Notes', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch5', title: 'Chapter 5: Full Notes', file: './pdfs/10th class/10_English_Textbook.pdf' }
        ],
        'textbook': [
            { id: 'ch1', title: 'Chapter 1: Text Book', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch2', title: 'Chapter 2: Text Book', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch3', title: 'Chapter 3: Text Book', file: './pdfs/10th class/10_English_Textbook.pdf' }
        ],
        'studymaterial': [
            { id: 'ch1', title: 'Chapter 1: Study Material', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch2', title: 'Chapter 2: Study Material', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch3', title: 'Chapter 3: Study Material', file: './pdfs/10th class/10_English_Textbook.pdf' },
            { id: 'ch4', title: 'Chapter 4: Study Material', file: './pdfs/10th class/10_English_Textbook.pdf' }
        ],
        '10_tel': [
            { id: 'ch1', title: 'Chapter 1: Telugu Notes', file: './pdfs/10th class/10_Telugu_Textbook.pdf' }
        ]
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
