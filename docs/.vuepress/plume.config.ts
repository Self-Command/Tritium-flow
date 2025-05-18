import { defineThemeConfig } from 'vuepress-theme-plume'
import { navbar } from './navbar'
import { notes } from './notes'



/**
 * @see https://theme-plume.vuejs.press/config/basic/
 */
export default defineThemeConfig({
  logo: 'https://theme-plume.vuejs.press/plume.png',

  appearance: true,  // 配置 深色模式

  social: [
    { icon: 'github', link: 'https://github.com/shenbudu' },
    { icon: 'qq', link: 'https://wpa.qq.com/msgrd?v=3&uin=2056503761&site=qq&menu=yes' },
  ],
  navbarSocialInclude: ['github'], // 允许显示在导航栏的 social 社交链接
  aside: true, // 页内侧边栏， 默认显示在右侧
  outline: [2, 3], // 页内大纲， 默认显示 h2, h3

  

  /**
   * 文章版权信息
   * @see https://theme-plume.vuejs.press/guide/features/copyright/
   */
  // copyright: true,

  prevPage: true,   // 是否启用上一页链接
  nextPage: true,   // 是否启用下一页链接
  createTime: true, // 是否显示文章创建时间

  /* 站点页脚 */
  // footer: {
  //   message: 'Power by <a target="_blank" href="https://v2.vuepress.vuejs.org/">VuePress</a> & <a target="_blank" href="https://theme-plume.vuejs.press">vuepress-theme-plume</a>',
  //   copyright: '',
  // },



  /**
   * @see https://theme-plume.vuejs.press/config/basic/#profile
   */

  // 博客右边卡片个人信息配置
  profile: {
    name: '花落晓斩神',
    description: '',
    avatar: '/.vuepress/public/shenbudu.jpg',
    location: '中国四川省宜宾市',
    organization: '泸州职业技术学院',
    circle: true,
    layout: 'right',
  },


  // navbar,
  // notes,

  // autoFrontmatter: false, // 是否自动添加 frontmatter
  autoFrontmatter: {
    permalink: false,  // 是否生成永久链接
    createTime: true, // 是否生成创建时间
    title: true,      // 是否生成标题
  },



  // 导航栏配置
  navbar: [
    {
      text: '首页',
      link: '/',
      icon: 'material-symbols:home'
    },
    {
      text: '代码编程',
      icon: 'mdi:code-tags',
      items: [
        {
          text: 'Web 开发',
          icon: 'logos:html-5',
          items: [
            { text: 'JavaScript', link: '/notes/Code/Code-programming/Web-Development/JavaScript-Knowledge-Base/', icon: 'skill-icons:vuejs-light' ,badge: '动态类型',},
            { text: 'TypeScript', link: '/notes/Code/Code-programming/Web-Development/TypeScript-Knowledge-Base/', icon: 'skill-icons:threejs-light',badge: '动态强类型',}, // 修正图标
            { text: 'Ruby', link: '/notes/Code/Code-programming/Web-Development/Ruby-Knowledge-Base/', icon: 'skill-icons:prometheus', badge: '面向对象' }, // 更新更合适的图标
            { text: 'Lua', link: '/notes/Code/Code-programming/Web-Development/Lua-Knowledge-Base/', icon: 'skill-icons:lua-light',badge: '可嵌入式' }
          ]
        },
        {
          text: '后端服务',
          icon: 'logos:docker-icon',
          items: [
            { text: 'Go', link: '/notes/Code/Code-programming/Backend-service/Go-Knowledge-Base/', icon: 'logos:go',badge:'静态强类型' },
            { text: 'Java', link: '/notes/Code/Code-programming/Backend-service/Java-Knowledge-Base/', icon: 'logos:java',badge:'面向对象'  },
            { text: 'C#', link: '/notes/Code/Code-programming/Backend-service/C%23-Knowledge-Base/', icon: 'logos:c-sharp',badge:'NET核心'  }
          ]
        },
        {
          text: '数据科学与 AI',
          icon: 'skill-icons:azure-light',
          items: [
            { text: 'Python', link: '/notes/Code/Code-programming/Data-Science-and-AI/Python-Knowledge-Base/', icon: 'logos:python' ,badge:'科学计算' },
            { text: 'R', link: '/notes/Code/Code-programming/Data-Science-and-AI/R-Knowledge-Base/', icon: 'logos:r-lang',badge:'绘图 统计分析'  },
            { text: 'Julia', link: '/notes/Code/Code-programming/Data-Science-and-AI/Julia-Knowledge-Base/', icon: 'skill-icons:julia-light',badge:'高性能动态类型'  }
          ]
        },
        {
          text: '移动开发',
          icon: 'logos:adonisjs-icon',
          items: [
            { text: 'Kotlin', link: '/notes/Code/Code-programming/Mobile-Development/Kotlin-Knowledge-Base/', icon: 'logos:kotlin-icon',badge:'静态类型'  },
            { text: 'Swift', link: '/notes/Code/Code-programming/Mobile-Development/Swift-Knowledge-Base/', icon: 'logos:swift' ,badge:'Apple 生态' },
            { text: 'Dart', link: '/notes/Code/Code-programming/Mobile-Development/Dart-Knowledge-Base/', icon: 'logos:dart',badge:'客户端优化'}
          ]
        },
        {
          text: '系统编程',
          icon: 'logos:linux-tux',
          items: [
            { text: 'C', link: '/notes/Code/Code-programming/System-Programming/C-Knowledge-Base/', icon: 'logos:c',badge: '通用编程'},
            { text: 'C++', link: '/notes/Code/Code-programming/System-Programming/C++-Knowledge-Base/', icon: 'logos:c-plusplus' ,badge: 'C升级版'}, // 修正图标
            { text: 'Rust', link: '/notes/Code/Code-programming/System-Programming/Rust-Knowledge-Base/', icon: 'skill-icons:rust',badge: '内存安全' } // 修正图标
          ]
        }
      ]
    },
    {
      text: '人工智能',
      icon: 'material-symbols:robot',
      items: [
        { text: '人工智能-知识库', link: '/notes/AI/', icon: 'material-symbols:library-books' },
        {
          text: 'AI概览', icon: 'material-symbols:lightbulb', items: [
            { text: '阶段一：人工智能概览', link: '/notes/AI/1.人工智能概览/', icon: 'material-symbols:lightbulb', badge: '了解AI'},
            { text: '阶段二：人工智能基础', link: '/notes/AI/2.人工智能基础/', icon: 'material-symbols:science',badge: '学习AI' } // 修正图标,
          ],
        },
        {
          text: 'AI学习', icon: 'material-symbols:lightbulb', items: [
            { text: '阶段三：机器学习', link: '/notes/AI/3.机器学习/', icon: 'material-symbols:model-training' , badge: 'AI学习方法' }, // 修正图标
            { text: '阶段四：深度学习', link: '/notes/AI/4.深度学习/', icon: 'material-symbols:memory' ,badge: 'AI加强学习方法' }, // 修正图标
          ],
        },
        {
          text: 'AI应用',
          icon: 'material-symbols:school',
          items: [
            { text: '阶段五：前沿技术', link: '/notes/AI/5.前沿技术/', icon: 'material-symbols:rocket-launch',badge: '扩展AI技术'},
            { text: '阶段六：部署模型', link: '/notes/AI/6.模型部署/', icon: 'material-symbols:cloud-upload' ,badge: '构建自己的AI'}, // 修正图标
            { text: '阶段七：法律伦理和发展方向', link: '/notes/AI/7.法律伦理和发展/', icon: 'material-symbols:gavel',badge: 'AI法律伦理'} // 修正图标
          ]
        }
      ]
    },
    {
      text: '我的课程',
      icon: 'material-symbols:computer',
      items: [
        {
          text: '专本本学习目录', icon: 'material-symbols:timeline',
          items: [
            { text: '高等数学总目录', link: '/notes/Ad-Math/', icon: 'material-symbols:timeline' },
            { text: '大学英语总目录', link: '/notes/College-English/', icon: 'material-symbols:abc' },
            { text: '计算机基础总目录', link: '/notes/Computer-Basics/', icon: 'material-symbols:computer' },
          ],
        },
        {
          text: '高等数学目录', icon: 'material-symbols:library-books', items: [
            {
              text: '函数、极限与连续',
              link: '/notes/Ad-Math/1.函数、极限与连续/',
              icon: 'material-symbols:timeline'  
            },
            {
              text: '一元函数微分学',
              link: '/notes/Ad-Math/2.一元函数微分学/',
              icon: 'material-symbols:show-chart'  
            },
            {
              text: '一元函数积分学',
              link: '/notes/Ad-Math/3.一元函数积分学/',
              icon: 'material-symbols:area-chart'  
            },
            {
              text: '向量代数与空间解析几何',
              link: '/notes/Ad-Math/4.向量代数与空间解析几何/',
              icon: 'material-symbols:3d-rotation'
            },
            {
              text: '多元函数微分学与二重积分',
              link: '/notes/Ad-Math/5.多元函数微分学与二重积分/',
              icon: 'material-symbols:grid-on' 
            },
            {
              text: '无穷级数',
              link: '/notes/Ad-Math/6.无穷级数/',
              icon: 'material-symbols:all-inclusive' 
            },
            {
              text: '常微分方程',
              link: '/notes/Ad-Math/7.常微分方程/',
              icon: 'material-symbols:polyline'
            },
            {
              text: '线性代数',
              link: '/notes/Ad-Math/8.线性代数/',
              icon: 'material-symbols:table-chart'
            },
            {
              text: '辅助资源与复习策略',
              link: '/notes/Ad-Math/9.辅助资源与复习策略/',
              icon: 'material-symbols:help-center'
            }
          ]
        },

        {
          text: '大学英语目录', icon: 'material-symbols:computer',
          items: [
            { text: '语言知识', link: '/notes/College-English/1 语言知识/', icon: 'material-symbols:abc' },
            { text: '阅读理解', link: '/notes/College-English/2 阅读/', icon: 'material-symbols:article' },
            { text: '中英翻译', link: '/notes/College-English/3 翻译/', icon: 'material-symbols:translate' },
            { text: '作文写作', link: '/notes/College-English/4 写作/', icon: 'material-symbols:edit-document' },
            { text: '题型练习', link: '/notes/College-English/5 题型练习/', icon: 'material-symbols:checklist' } // 修正图标
          ]
        },
        { text: '计算机基础目录', icon: 'material-symbols:computer',
          items: [
            { text: '计算机组成原理', link: '/notes/Computer-Basics/1.计算机基础知识/', icon: 'material-symbols:computer' },
            { text: '计算机软硬件基础', link: '/notes/Computer-Basics/2.计算机软硬件基础/', icon: 'material-symbols:table-chart' },
            { text: '办公自动化', link: '/notes/Computer-Basics/3.办公自动化/', icon: 'material-symbols:network-check' },
            { text: '网络与信息安全', link: '/notes/Computer-Basics/4.网络与信息安全/', icon: 'material-symbols:database' },
            { text: '算法与程序设计', link: '/notes/Computer-Basics/5.算法与程序设计/', icon: 'material-symbols:computer' },
            { text: '数据库技术', link: '/notes/Computer-Basics/6.数据库技术/', icon: 'material-symbols:computer' },
            { text: '计算机新技术', link: '/notes/Computer-Basics/7.计算机新技术/', icon: 'material-symbols:network-check' },
          ],
        },
      ],
    },
    {
      text: '资源收录',
      link: '/notes/Public-Service/',
      icon: 'material-symbols:coffee'
    },
    {
      text: '我的收藏',
      link: '/notes/Public-Service/',
      icon: 'material-symbols:coffee'
    },
    {
      text: '我的生活',
      link: '/notes/My-Life/',
      icon: 'material-symbols:coffee'
    },
    {
      text: '更多',
      icon: 'material-symbols:info',
      items: [
        {
          text: '本站相关', icon: 'material-symbols:info',
          items: [
            { text: '友情链接', link: '/other-page/friends/', icon: 'material-symbols:info' },
            { text: '关于本站', link: '/notes/More/About/', icon: 'material-symbols:info' },
          ],
        },
        {
          text: '联系方式', icon: 'material-symbols:info',
          items: [
            { text: '邮箱', link: '/notes/More/About/', icon: 'material-symbols:email' },
            { text: 'QQ', link: '/notes/More/About/', icon: 'material-symbols:question-mark' },
          ]
        },
        {
          text: '留言&反馈', icon: 'material-symbols:info',
          items: [
            { text: '留言面板', link: '/notes/More/About/', icon: 'material-symbols:question-mark' },
            { text: '反馈收集', link: '/notes/More/About/', icon: 'material-symbols:question-mark' },
          ],
        },
      ],
    },
  ],



  // 代码编程侧边栏配置
  sidebar: {
    '/notes/Code/Code-programming/': [
      {
        text: 'Web 开发',
        icon: 'skill-icons:html',
        collapsed: false,
        items: [
          {
            text: 'JavaScript 语言',
            // icon: 'skill-icons:vuejs-light',
            prefix: '/notes/Code/Code-programming/Web-Development/JavaScript-Knowledge-Base/',
            // collapsed: true,   
            // items: 'auto' 
            link: '/notes/Code/Code-programming/Web-Development/JavaScript-Knowledge-Base/',
          },
          {
            text: 'TypeScript 语言',
            // icon: 'skill-icons:threejs-light',
            prefix: '/notes/Code/Code-programming/Web-Development/TypeScript-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Web-Development/TypeScript-Knowledge-Base/',
          },
          {
            text: 'Ruby 语言',
            // icon: 'skill-icons:prometheus',
            prefix: '/notes/Code/Code-programming/Web-Development/Ruby-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Web-Development/Ruby-Knowledge-Base/',
          },
          {
            text: 'Lua 语言',
            // icon: 'skill-icons:lua-light',
            prefix: '/notes/Code/Code-programming/Web-Development/Lua-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Web-Development/Lua-Knowledge-Base/',
          }
        ]
      },
      {
        text: '后端服务',
        icon: 'skill-icons:docker',
        collapsed: false,
        items: [
          {
            text: 'Go 语言',
            // icon: 'skill-icons:golang',
            prefix: '/notes/Code/Code-programming/Backend-service/Go-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Backend-service/Go-Knowledge-Base/',
          },
          {
            text: 'Java 语言',
            // icon: 'skill-icons:java-light',
            prefix: '/notes/Code/Code-programming/Backend-service/Java-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Backend-service/Java-Knowledge-Base/',
          },
          {
            text: 'C# 语言',
            // icon: 'skill-icons:cs',
            prefix: '/notes/Code/Code-programming/Backend-service/C#-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Backend-service/C_-Knowledge-Base/',
          }
        ]
      },
      {
        text: '数据科学与 AI',
        icon: 'skill-icons:azure-light',
        collapsed: false,
        items: [
          {
            text: 'Python 语言',
            // icon: 'skill-icons:python-light',
            prefix: '/notes/Code/Code-programming/Data-Science-and-AI/Python-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Data-Science-and-AI/Python-Knowledge-Base/',
          },
          {
            text: 'R 语言',
            // icon: 'skill-icons:remix-light',
            prefix: '/notes/Code/Code-programming/Data-Science-and-AI/R-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Data-Science-and-AI/R-Knowledge-Base/',
          },
          {
            text: 'Julia 语言',
            // icon: 'skill-icons:julia-light',
            prefix: '/notes/Code/Code-programming/Data-Science-and-AI/Julia-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Data-Science-and-AI/Julia-Knowledge-Base/',
          }
        ]
      },
      {
        text: '移动开发',
        icon: 'logos:adonisjs-icon',
        collapsed: false,
        items: [
          {
            text: 'Kotlin 语言',
            // icon: 'skill-icons:kotlin-light',
            prefix: '/notes/Code/Code-programming/Mobile-Development/Kotlin-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Mobile-Development/Kotlin-Knowledge-Base/',
          },
          {
            text: 'Swift 语言',
            // icon: 'skill-icons:swift',
            prefix: '/notes/Code/Code-programming/Mobile-Development/Swift-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Mobile-Development/Swift-Knowledge-Base/',
          },
          {
            text: 'Dart 语言',
            // icon: 'skill-icons:dart-light',
            prefix: '/notes/Code/Code-programming/Mobile-Development/Dart-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/Mobile-Development/Dart-Knowledge-Base/',
          }
        ]
      },
      {
        text: '系统编程',
        icon: 'skill-icons:linux-light',
        collapsed: false,
        items: [
          {
            text: 'C 语言',
            // icon: 'skill-icons:c',
            prefix: '/notes/Code/Code-programming/System-Programming/C-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/System-Programming/C-Knowledge-Base/',
          },
          {
            text: 'C++ 语言',
            // icon: 'skill-icons:cpp',
            prefix: '/notes/Code/Code-programming/System-Programming/C++-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/System-Programming/C++-Knowledge-Base/',
          },
          {
            text: 'Rust 语言',
            // icon: 'skill-icons:rust',
            prefix: '/notes/Code/Code-programming/System-Programming/Rust-Knowledge-Base/',
            // collapsed: true,
            // items: 'auto'
            link: '/notes/Code/Code-programming/System-Programming/Rust-Knowledge-Base/',
          }
        ]
      }
    ],
    '/notes/Code/Code-programming/Backend-service/Java-Knowledge-Base/': [
      {
        text: 'Java 知识库',
        icon: 'skill-icons:java-light',
        prefix: '/notes/Code/Code-programming/Backend-service/Java-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Backend-service/C_-Knowledge-Base/': [
      {
        text: 'C# 知识库',
        icon: 'skill-icons:cs',
        prefix: '/notes/Code/Code-programming/Backend-service/C#-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Backend-service/Go-Knowledge-Base/': [
      {
        text: 'GO 知识库',
        icon: 'skill-icons:golang',
        prefix: '/notes/Code/Code-programming/Backend-service/Go-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Data-Science-and-AI/Julia-Knowledge-Base/': [
      {
        text: 'Julia 知识库',
        icon: 'skill-icons:julia-light',
        prefix: '/notes/Code/Code-programming/Data-Science-and-AI/Julia-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Data-Science-and-AI/Python-Knowledge-Base/': [
      {
        text: 'Python 知识库',
        icon: 'skill-icons:python-light',
        prefix: '/notes/Code/Code-programming/Data-Science-and-AI/Python-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Data-Science-and-AI/R-Knowledge-Base/': [
      {
        text: 'R 知识库',
        icon: 'skill-icons:remix-light',
        prefix: '/notes/Code/Code-programming/Data-Science-and-AI/R-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Mobile-Development/Dart-Knowledge-Base/': [
      {
        text: 'Dart 知识库',
        icon: 'skill-icons:dart-light',
        prefix: '/notes/Code/Code-programming/Mobile-Development/Dart-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Mobile-Development/Kotlin-Knowledge-Base/': [
      {
        text: 'Kotlin 知识库',
        icon: 'skill-icons:kotlin-light',
        prefix: '/notes/Code/Code-programming/Mobile-Development/Kotlin-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Mobile-Development/Swift-Knowledge-Base/': [
      {
        text: 'Swift 知识库',
        icon: 'skill-icons:swift',
        prefix: '/notes/Code/Code-programming/Mobile-Development/Swift-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/System-Programming/C-Knowledge-Base/': [
      {
        text: 'C 知识库',
        icon: 'skill-icons:c',
        prefix: '/notes/Code/Code-programming/System-Programming/C-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/System-Programming/C++-Knowledge-Base/': [
      {
        text: 'C++ 知识库',
        icon: 'skill-icons:cpp',
        prefix: '/notes/Code/Code-programming/System-Programming/C++-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/System-Programming/Rust-Knowledge-Base/': [
      {
        text: 'Rust 知识库',
        icon: 'skill-icons:rust',
        prefix: '/notes/Code/Code-programming/System-Programming/Rust-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Web-Development/JavaScript-Knowledge-Base/': [
      {
        text: 'JavaScript 知识库',
        icon: 'skill-icons:vuejs-light',
        prefix: '/notes/Code/Code-programming/Web-Development/JavaScript-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Web-Development/TypeScript-Knowledge-Base/': [
      {
        text: 'TypeScript 知识库',
        icon: 'skill-icons:threejs-light',
        prefix: '/notes/Code/Code-programming/Web-Development/TypeScript-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Web-Development/Ruby-Knowledge-Base/': [
      {
        text: 'Ruby 语言',
        icon: 'skill-icons:prometheus',
        prefix: '/notes/Code/Code-programming/Web-Development/Ruby-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Code/Code-programming/Web-Development/Lua-Knowledge-Base/': [
      {
        text: 'Lua 语言',
        icon: 'skill-icons:lua-light',
        prefix: '/notes/Code/Code-programming/Web-Development/Lua-Knowledge-Base/',
        collapsed: false,
        items: 'auto',
      },
    ],
    // 人工智能侧边栏配置
    '/notes/AI/': [
      {
        text: '人工智能-知识库',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/AI/1.人工智能概览/': [
      {
        text: '阶段一：人工智能概览',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/AI/2.人工智能基础/': [
      {
        text: '阶段二：人工智能基础',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/AI/3.机器学习/': [
      {
        text: '阶段三：机器学习',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/AI/4.深度学习/': [
      {
        text: '阶段四：深度学习',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/AI/5.前沿技术/': [
      {
        text: '阶段五：前沿技术',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/AI/6.模型部署/': [
      {
        text: '阶段六：部署模型',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/AI/7.法律伦理和发展/': [
      {
        text: '阶段七：法律伦理和发展方向',
        collapsed: false,
        items: 'auto',
      },
    ],
    // 高等数学配置
    '/notes/Ad-Math/': [
      {
        text: '高等数学-知识库',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/1.函数、极限与连续': [
      {
        text: '1.函数、极限与连续',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/2.一元函数微分学/': [
      {
        text: '2.一元函数微分学',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/3.一元函数积分学/': [
      {
        text: '3.一元函数积分学',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/4.向量代数与空间解析几何/': [
      {
        text: '4.向量代数与空间解析几何',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/5.多元函数微分学与二重积分/': [
      {
        text: '5.多元函数微分学与二重积分',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/6.无穷级数/': [
      {
        text: '6.无穷级数/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/7.常微分方程/': [
      {
        text: '7.常微分方程/',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/8.线性代数/': [
      {
        text: '8.线性代数',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Ad-Math/9.辅助资源与复习策略/': [
      {
        text: '9.辅助资源与复习策略/',
        collapsed: false,
        items: 'auto',
      },
    ],
    // 大学英语侧边栏配置
    '/notes/College-English/': [
      {
        text: '大学英语-知识库',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/College-English/1 语言知识/': [
      {
        text: '语言知识',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/College-English/2 阅读/': [
      {
        text: '阅读理解',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/College-English/3 翻译/': [
      {
        text: '中英翻译',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/College-English/4 写作/': [
      {
        text: '作文写作',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/College-English/5 题型练习/': [
      {
        text: '题型练习',
        collapsed: false,
        items: 'auto',
      },
    ],
    // 计算机基础知识侧边栏配置

    '/notes/Computer-Basics/': [
      {
        text: '计算机基础知识-知识库',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Computer-Basics/1.计算机基础知识/': [
      {
        text: '计算机基础知识',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Computer-Basics/2.计算机软硬件基础/': [
      {
        text: '计算机软硬件基础',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Computer-Basics/3.办公自动化/': [
      {
        text: '办公自动化',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Computer-Basics/4.网络与信息安全/': [
      {
        text: '网络与信息安全',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Computer-Basics/5.算法与程序设计/': [
      {
        text: '算法与程序设计',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Computer-Basics/6.数据库技术/': [
      {
        text: '数据库技术',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/Computer-Basics/7.计算机新技术': [
      {
        text: '计算机新技术',
        collapsed: false,
        items: 'auto',
      },
    ],
    // 大学百科侧边栏配置
    '/notes/College-Baike/': [
      {
        text: '大学百科-知识库',
        collapsed: false,
        items: 'auto',
      },
    ],
    '/notes/College-Baike/1.校园指南/': [
      {
        text: '1.校园指南',
        collapsed: false,
        items: 'auto',
      },
    ],
     '/notes/College-Baike/2.宿舍指南/': [
      {
        text: '2.宿舍指南',
        collapsed: false,
        items: 'auto',
      },
    ],
        '/notes/College-Baike/3.考取证书/': [
      {
        text: '3.考取证书',
        collapsed: false,
        items: 'auto',
      },
    ],
        '/notes/College-Baike/4.专升本政策/': [
      {
        text: '4.专升本政策',
        collapsed: false,
        items: 'auto',
      },
    ],
        '/notes/College-Baike/5.学习资源/': [
      {
        text: '5.学习资源',
        collapsed: false,
        items: 'auto',
      },
    ],
  },



  /**
   * 公告板
   * @see https://theme-plume.vuejs.press/guide/features/bulletin/
   */
  // bulletin: {
  //   layout: 'top-right',
  //   contentType: 'markdown',
  //   title: '公告板标题',
  //   content: '公告板内容',
  // },

  /* 过渡动画 @see https://theme-plume.vuejs.press/config/basic/#transition */
  // transition: {
  //   page: true,        // 启用 页面间跳转过渡动画
  //   postList: true,    // 启用 博客文章列表过渡动画
  //   appearance: 'fade',  // 启用 深色模式切换过渡动画, 或配置过渡动画类型
  // },

})
