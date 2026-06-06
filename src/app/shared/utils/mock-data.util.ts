export class MockDataGenerator {
    private static _employees: any[] | null = null;
    private static realNames = [
        'Arjun Mehta', 'Priya Sharma', 'Rahul Gandhi', 'Sneha Reddy', 'Vikram Singh',
        'Anita Desai', 'Karthik Raja', 'Deepa Nair', 'Sanjay Gupta', 'Lakshmi Iyer',
        'Rohan Verma', 'Ananya Ray', 'Suresh Kumar', 'Kavita Joshi', 'Aditya Birla',
        'Meera Krishnan', 'Rajesh Patel', 'Shweta Tiwari', 'Sameer Khan', 'Pooja Hegde',
        'Sunil Gavaskar', 'Sachin Tendulkar', 'Mary Kom', 'Saina Nehwal', 'P.V. Sindhu',
        'Abhinav Bindra', 'Viswanathan Anand', 'Mithali Raj', 'Neeraj Chopra', 'Rani Rampal'
    ];


    static generateEmployees(count: number = 2000) {
        if (this._employees && this._employees.length >= count) {
            return this._employees.slice(0, count);
        }

        const departments = ['IT', 'HR', 'Finance', 'Marketing', 'Sales', 'Operations'];
        const roles = ['Software Engineer', 'Project Manager', 'HR Manager', 'Data Analyst', 'UI Designer'];
        const statuses = ['Active', 'Inactive', 'On Leave'];
        const banks = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Mahindra'];

        const data = Array.from({ length: count }, (_, i) => {
            const gross = 50000 + (i % 100) * 1000;
            const net = gross * 0.85; // Simple estimation

            return {
                id: i + 1,
                employeeId: `EMP-${String(i + 1).padStart(4, '0')}`,
                name: this.realNames[i % this.realNames.length],
                role: roles[i % roles.length],
                department: departments[i % departments.length],
                status: statuses[i % statuses.length],
                joinDate: new Date(2020, 0, 1 + (i % 365)).toISOString().split('T')[0],
                relievingDate: i % 10 === 0 ? new Date(2024, 0, 1 + (i % 365)).toISOString().split('T')[0] : null,

                // Verification
                aadhaarNumber: `4${Math.floor(10000000000 + Math.random() * 90000000000)}`,
                panNumber: `ABCDE${Math.floor(1000 + Math.random() * 9000)}F`,

                // Bank Details
                bankName: banks[i % banks.length],
                accountNumber: `${Math.floor(1000000000 + Math.random() * 9000000000)}`,
                ifscCode: `${banks[i % banks.length].substring(0, 4).toUpperCase()}0123456`,

                // Contact Info
                email: `${this.realNames[i % this.realNames.length].toLowerCase().replace(/\s/g, '.')}@company.com`,
                personalEmail: `${this.realNames[i % this.realNames.length].toLowerCase().replace(/\s/g, '.')}@gmail.com`,
                phoneNumber: `9${Math.floor(100000000 + Math.random() * 900000000)}`,

                // Salary
                grossSalary: gross,
                netSalary: net,

                // Documents Simulation
                documents: {
                    aadhaar: { name: 'aadhaar_v1.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 45000, lastModified: Date.now() },
                    pan: { name: 'pan_card.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 32000, lastModified: Date.now() }
                }
            };
        });

        this._employees = data;
        return data;
    }

    static generateEmployeeAssets(count: number = 200) {
        const categories = ['Laptop', 'Mobile', 'Headset', 'Monitor', 'Keyboard'];
        const statuses = ['Active', 'In Repair', 'Retired'];

        return Array.from({ length: count }, (_, i) => ({
            id: i + 1,
            tag: `EMP-AST-${String(i + 1).padStart(5, '0')}`,
            employeeId: `EMP-${String(i + 1).padStart(4, '0')}`,
            name: `Asset for ${this.realNames[i % this.realNames.length]}`,
            category: categories[i % categories.length],
            employeeName: this.realNames[i % this.realNames.length],
            distributedOn: new Date(2023, 0, 1 + (i % 365)).toISOString().split('T')[0],
            status: statuses[i % statuses.length]
        }));
    }

    static generateCompanyAssets(count: number = 200) {
        const categories = ['Server', 'Router', 'Switch', 'Printer', 'Projector'];
        const statuses = ['Active', 'Maintenance', 'Decommissioned'];
        const addresses = ['Industrial Area Phase 1, Bangalore', 'Tech Park Floor 2, Hyderabad', 'IT Hub Building A, Pune', 'Business District, Mumbai'];
        const companies = ['TechCorp', 'InnovateSoft', 'GlobalLogistics', 'EcoFriendly', 'FutureVision'];
        const plans = ['Basic Starter', 'Professional', 'Enterprise'];
        const billingCycles = ['Monthly', 'Yearly'];

        return Array.from({ length: count }, (_, i) => {
            const plan = plans[i % plans.length];
            const monthlyCost = plan === 'Basic Starter' ? 49 : (plan === 'Professional' ? 199 : 999);
            const cycle = billingCycles[i % billingCycles.length];
            const annualCost = monthlyCost * 12 * 0.9;

            return {
                id: i + 1,
                companyName: companies[i % companies.length],
                name: `Company Asset ${i + 1}`,
                category: categories[i % categories.length],
                quantity: Math.floor(Math.random() * 50) + 1,
                purchaseDate: new Date(2022, 0, 1 + (i % 365)).toISOString().split('T')[0],
                warrantyExpiry: new Date(2025, 0, 1 + (i % 365)).toISOString().split('T')[0],
                address: addresses[i % addresses.length],
                status: statuses[i % statuses.length],

                // Owner Company Subscription Info
                subscriptionPlan: plan,
                billingCycle: cycle,
                monthlyCost: monthlyCost,
                annualCost: annualCost,
                totalSpent: (i + 1) * 2000,
                activationDate: new Date(2023, 0, 1).toISOString().split('T')[0],
                renewalDate: new Date(2024, 0, 1).toISOString().split('T')[0],
                companyStatus: 'Active',
                email: `contact@${companies[i % companies.length].toLowerCase().replace(/\s/g, '')}.com`,
                phoneNumber: `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`
            };
        });
    }

    static generateSubscriptions(count: number = 100) {
        const services = ['Internet (Primary)', 'Internet (Backup)', 'Cloud Hosting', 'Email Services', 'CRM Software', 'Project Management Tool'];
        const providers = ['Airtel', 'Jio', 'AWS', 'Google Workspace', 'Salesforce', 'Atlassian'];
        const statuses = ['Active', 'Expired', 'Pending Renewal'];

        return Array.from({ length: count }, (_, i) => ({
            id: i + 1,
            name: services[i % services.length],
            provider: providers[i % providers.length],
            plan: `${['Silver', 'Gold', 'Platinum'][i % 3]} Plan`,
            startDate: new Date(2023, 0, 1 + (i % 365)).toISOString().split('T')[0],
            expiryDate: new Date(2024, 0, 1 + (i % 365)).toISOString().split('T')[0],
            monthlyCost: (i + 1) * 50,
            status: statuses[i % statuses.length]
        }));
    }

    static generateSubscriptionPlans() {
        return [
            {
                id: 'basic',
                name: 'Basic Starter',
                price: 49,
                billing: 'per month',
                description: 'Essential features for small teams',
                features: ['Up to 5 Users', 'Basic IT Support', '10GB Storage', 'Asset Tracking (Basic)'],
                color: 'blue'
            },
            {
                id: 'pro',
                name: 'Professional',
                price: 199,
                billing: 'per month',
                description: 'Advanced features for growing businesses',
                features: ['Unlimited Users', 'Priority Support', '100GB Storage', 'Advanced Reporting', 'Fleet Management'],
                color: 'indigo',
                isPopular: true
            },
            {
                id: 'enterprise',
                name: 'Enterprise',
                price: 999,
                billing: 'per month',
                description: 'Custom solutions for large organizations',
                features: ['Dedicated Account Manager', '24/7 Premium Support', 'Unlimited Storage', 'Custom Workflows', 'SLA Guarantee'],
                color: 'purple'
            }
        ];
    }

    static generateTickets(count: number = 20000) {
        const priorities = ['Low', 'Medium', 'High', 'Critical'];
        const statuses = ['Pending', 'In Progress', 'Completed'];
        const companies = ['TechCorp', 'InnovateSoft', 'GlobalLogistics', 'EcoFriendly', 'FutureVision'];

        const tickets = Array.from({ length: count }, (_, i) => ({
            id: `TKT-${String(i + 1).padStart(5, '0')}`,
            subject: `Issue ${i + 1}: System Slowdown`,
            description: `This is a detailed description for ticket ${i + 1}. The user is experiencing performance issues and requires immediate assistance.`,
            requester: this.realNames[i % this.realNames.length],
            companyName: companies[i % companies.length],
            assigneeName: `Support Agent ${i % 10 + 1}`,
            employee: this.realNames[(i + 5) % this.realNames.length], // Employee handling the ticket
            mobileNumber: `+91 98765 ${String(i % 100000).padStart(5, '0')}`,
            emailId: `user${i}@${companies[i % companies.length].toLowerCase()}.com`,
            priority: priorities[i % priorities.length],
            status: statuses[i % statuses.length],
            created: new Date(2023, 0, 1 + (i % 365)).toISOString().split('T')[0],
            // SLA
            slaDuration: ['6h', '1d', '2d'][i % 3], // Random SLA
            dueDate: new Date(2023, 0, 1 + (i % 365) + 1).toISOString(), // roughly next day
            escalationLevel: i % 10 === 0 ? 2 : (i % 5 === 0 ? 1 : 0),
            slaStatus: ['On Time', 'Near Due', 'Overdue', 'Escalated'][i % 4],
            timeline: []
        }));

        // Refine mock data logic for consistency
        return tickets.map((t: any) => {
            const createdDate = new Date(t.created);
            const slaHours = t.slaDuration === '6h' ? 6 : (t.slaDuration === '1d' ? 24 : 48);
            const due = new Date(createdDate.getTime() + slaHours * 60 * 60 * 1000);
            t.dueDate = due.toISOString();
            return t;
        });
    }

    static generateAttendance(count: number = 20000) {
        const statuses = ['Present', 'Late', 'Half Day', 'Absent', 'WFH', 'On-Site'];
        const devices = ['iPhone 15 Pro', 'Samsung S24', 'Pixel 8', 'Web Browser'];

        return Array.from({ length: count }, (_, i) => ({
            id: i + 1,
            employeeId: `EMP-${String((i % 1000) + 1).padStart(4, '0')}`,
            employeeName: this.realNames[i % this.realNames.length],
            date: new Date(2023, 0, 1 + (i % 365)).toISOString().split('T')[0],
            checkIn: '09:' + String(i % 60).padStart(2, '0') + ' AM',
            checkOut: '05:' + String(i % 60).padStart(2, '0') + ' PM',
            status: statuses[i % statuses.length],
            checkInCoords: { lat: 12.9716 + (Math.random() - 0.5) * 0.01, lng: 77.5946 + (Math.random() - 0.5) * 0.01 },
            checkOutCoords: { lat: 12.9716 + (Math.random() - 0.5) * 0.01, lng: 77.5946 + (Math.random() - 0.5) * 0.01 },
            address: 'Industrial Area, Phase II, Bangalore',
            deviceInfo: devices[i % devices.length],
            logoutType: i % 10 === 0 ? 'Auto' : 'Manual'
        }));
    }

    static generateProjects(count: number = 20000) {
        const statuses = ['Pending', 'In Progress', 'Completed'];

        return Array.from({ length: count }, (_, i) => ({
            id: i + 1,
            name: `Project ${i + 1}`,
            lead: this.realNames[(i + 10) % this.realNames.length],
            deadline: new Date(2024, 0, 1 + (i % 365)).toISOString().split('T')[0],
            status: statuses[i % statuses.length]
        }));
    }

    static generatePayroll(count: number = 20) {
        const statuses = ['Paid', 'Pending', 'Processing'];
        const roles = ['Software Engineer', 'Project Manager', 'HR Manager', 'Data Analyst', 'UI Designer'];

        return Array.from({ length: count }, (_, i) => {
            const gross = 50000 + (i % 100) * 1000;
            const basic = gross * 0.4;
            const pf = basic * 0.12;
            const net = gross - pf;

            return {
                id: `PAY-GEN-${i + 1}`,
                organizationCode: 'BOTSEDGE',
                employeeId: `EMP-${String(i + 1).padStart(4, '0')}`,
                employeeName: this.realNames[i % this.realNames.length],
                designation: roles[i % roles.length],
                month: 'October',
                year: 2023,
                date: new Date(2023, 9, 1 + (i % 30)).toISOString().split('T')[0],
                salary: {
                    basic: basic,
                    hra: gross * 0.2,
                    conveyance: gross * 0.1,
                    da: gross * 0.1,
                    medical: gross * 0.05,
                    otherAllowances: gross * 0.15,
                    grossSalary: gross
                },
                deductions: {
                    lopDays: 0,
                    lopAmount: 0,
                    pf: pf,
                    esi: 0,
                    totalDeductions: pf
                },
                netSalary: net,
                status: statuses[i % statuses.length],
                processedDate: new Date().toISOString().split('T')[0]
            };
        });
    }

    static generateAuditLogs(count: number = 20000) {
        const actions = ['Login', 'Update', 'Delete', 'Created', 'Export'];
        return Array.from({ length: count }, (_, i) => ({
            id: i + 1,
            user: this.realNames[(i + 15) % this.realNames.length],
            action: actions[i % actions.length],
            timestamp: new Date().toISOString(),
            details: `User performed ${actions[i % actions.length]} on record ${i + 1}`
        }));
    }

    static generateDepartments(count: number = 20000) {
        const statuses = ['Active', 'Inactive'];
        return Array.from({ length: count }, (_, i) => ({
            id: i + 1,
            name: `Department ${i + 1}`,
            code: `DEPT-${String(i + 1).padStart(4, '0')}`,
            head: this.realNames[(i + 20) % this.realNames.length],
            status: statuses[i % statuses.length]
        }));
    }

    static generateDesignations(count: number = 20000) {
        return Array.from({ length: count }, (_, i) => ({
            id: i + 1,
            title: `Designation ${i + 1}`,
            level: `Level ${i % 10 + 1}`,
            status: 'Active'
        }));
    }

    static generateCompanies(count: number = 20) {
        const statuses = ['Active', 'Inactive'];
        const plans = ['Basic Starter', 'Professional', 'Enterprise'];
        const billingCycles = ['Monthly', 'Yearly'];
        const industries = ['Software', 'Shipping', 'Finance', 'Manufacturing', 'Retail'];

        return Array.from({ length: count }, (_, i) => {
            const plan = plans[i % plans.length];
            const monthlyCost = plan === 'Basic Starter' ? 49 : (plan === 'Professional' ? 199 : 999);
            const cycle = billingCycles[i % billingCycles.length];
            const annualCost = monthlyCost * 12 * 0.9; // 10% discount for yearly

            return {
                id: i + 1,
                name: `${industries[i % industries.length]} Corp ${i + 1}`,
                code: `COMP-${String(i + 1).padStart(4, '0')}`,
                head: this.realNames[(i + 25) % this.realNames.length],
                industry: industries[i % industries.length],
                email: `contact@company${i + 1}.com`,
                phone: `+1 555-${String(i + 1000).padStart(4, '0')}`,
                location: 'International District',
                address: `${i + 100} Business Ave, Tech Park`,
                status: statuses[i % statuses.length],
                created: new Date(2022, 0, 1 + (i % 365)).toISOString().split('T')[0],

                // Subscription & Financials
                subscriptionPlan: plan,
                billingCycle: cycle,
                monthlyCost: monthlyCost,
                annualCost: annualCost,
                totalSpent: (i + 1) * 1500,
                activationDate: new Date(2023, 0, 1).toISOString().split('T')[0],
                renewalDate: new Date(2024, 0, 1).toISOString().split('T')[0]
            };
        });
    }

    static generateContracts(count: number = 20) {
        const types = ['SLA', 'NDA', 'Vendor', 'Employment', 'Service'];
        const statuses = ['Active', 'Expired', 'Draft', 'Terminated'];

        return Array.from({ length: count }, (_, i) => ({
            id: `CNT-${String(i + 1).padStart(4, '0')}`,
            title: `Contract ${i + 1} - ${types[i % types.length]}`,
            type: types[i % types.length],
            vendor: `Vendor ${i + 1}`,
            startDate: new Date(2023, 0, 1 + (i % 365)).toISOString().split('T')[0],
            endDate: new Date(2024, 0, 1 + (i % 365)).toISOString().split('T')[0],
            value: (i + 1) * 5000,
            status: statuses[i % statuses.length]
        }));
    }

    static generateRABills(count: number = 20) {
        const statuses = ['Paid', 'Pending', 'Overdue'];

        return Array.from({ length: count }, (_, i) => ({
            id: `INV-${String(i + 1).padStart(5, '0')}`,
            customer: `Client ${i + 1}`,
            project: `Project ${String.fromCharCode(65 + i % 26)}`,
            billDate: new Date(2023, 0, 1 + (i % 365)).toISOString().split('T')[0],
            dueDate: new Date(2023, 1, 1 + (i % 365)).toISOString().split('T')[0],
            amount: 1000 + (i * 150),
            tax: (1000 + (i * 150)) * 0.18,
            total: (1000 + (i * 150)) * 1.18,
            status: statuses[i % statuses.length]
        }));
    }

    static generateAMCContracts(count: number = 20) {
        const statuses = ['Active', 'Expired', 'Renewed'];
        const services = ['Hardware Maintenance', 'Software Support', 'Network Management'];

        return Array.from({ length: count }, (_, i) => ({
            id: `AMC-${String(i + 1).padStart(4, '0')}`,
            client: `Client ${i + 1}`,
            serviceType: services[i % services.length],
            startDate: new Date(2023, 0, 1 + (i % 365)).toISOString().split('T')[0],
            expiryDate: new Date(2024, 0, 1 + (i % 365)).toISOString().split('T')[0],
            cost: 15000 + (i * 1000),
            visits: Math.floor(Math.random() * 10),
            status: statuses[i % statuses.length]
        }));
    }

    static generateRevenueData(count: number = 20) {
        const sources = ['Subscription', 'Consulting', 'Support', 'Licensing'];

        return Array.from({ length: count }, (_, i) => ({
            id: i + 1,
            source: sources[i % sources.length],
            category: 'Operating Revenue',
            date: new Date(2023, 0, 1 + (i % 365)).toISOString().split('T')[0],
            amount: 5000 + (i * 250),
            client: `Client ${i + 1}`,
            reference: `REF-${String(i + 1).padStart(6, '0')}`,
            status: 'Recognized'
        }));
    }
}
