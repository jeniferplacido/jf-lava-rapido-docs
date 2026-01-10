import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './styles.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <h1 className="hero__title">🚗 {siteConfig.title}</h1>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/01-visao-geral/introducao">
            📚 Ver Documentação - 5min ⏱️
          </Link>
        </div>
      </div>
    </header>
  );
}

function HomepageFeatures() {
  const features = [
    {
      title: '🎯 Gestão Completa',
      description: (
        <>
          Controle total de atendimentos, funcionários, vales e folha de pagamento.
          Sistema integrado para operação diária do lava-rápido.
        </>
      ),
    },
    {
      title: '📱 Multi-Plataforma',
      description: (
        <>
          Painel web para admins e app mobile para funcionários.
          Sincronização em tempo real com Supabase.
        </>
      ),
    },
    {
      title: '🔒 Seguro e Escalável',
      description: (
        <>
          Row Level Security no PostgreSQL, Clean Architecture e pronto para crescer.
          LGPD compliant com audit log completo.
        </>
      ),
    },
  ];

  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {features.map((feature, idx) => (
            <div key={idx} className={clsx('col col--4')}>
              <div className="text--center padding-horiz--md">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomepageQuickStart() {
  return (
    <section className={styles.quickStart}>
      <div className="container">
        <h2 className="text--center margin-bottom--lg">🚀 Quick Start</h2>
        <div className="row">
          <div className="col col--4">
            <div className={clsx('card', styles.card)}>
              <div className="card__header">
                <h3>📖 1. Leia a Documentação</h3>
              </div>
              <div className="card__body">
                <p>Comece pela visão geral para entender o sistema.</p>
                <Link to="/01-visao-geral/introducao">
                  <button className="button button--primary button--block">
                    Ver Visão Geral
                  </button>
                </Link>
              </div>
            </div>
          </div>
          
          <div className="col col--4">
            <div className={clsx('card', styles.card)}>
              <div className="card__header">
                <h3>🏗️ 2. Entenda a Arquitetura</h3>
              </div>
              <div className="card__body">
                <p>Explore a arquitetura Clean e stack tecnológico.</p>
                <Link to="/04-arquitetura/visao-geral">
                  <button className="button button--primary button--block">
                    Ver Arquitetura
                  </button>
                </Link>
              </div>
            </div>
          </div>
          
          <div className="col col--4">
            <div className={clsx('card', styles.card)}>
              <div className="card__header">
                <h3>💻 3. Setup Local</h3>
              </div>
              <div className="card__body">
                <p>Clone o repo e rode localmente em 5 minutos.</p>
                <Link to="/intro#-quick-start">
                  <button className="button button--primary button--block">
                    Ver Comandos
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HomepageStats() {
  return (
    <section className={styles.stats}>
      <div className="container">
        <h2 className="text--center margin-bottom--lg">📊 Sobre o Sistema</h2>
        <div className="row">
          <div className="col col--3">
            <div className="text--center">
              <div className={styles.statNumber}>9</div>
              <div className={styles.statLabel}>Casos de Uso</div>
            </div>
          </div>
          <div className="col col--3">
            <div className="text--center">
              <div className={styles.statNumber}>12</div>
              <div className={styles.statLabel}>Tabelas no Banco</div>
            </div>
          </div>
          <div className="col col--3">
            <div className="text--center">
              <div className={styles.statNumber}>25+</div>
              <div className={styles.statLabel}>Docs Completos</div>
            </div>
          </div>
          <div className="col col--3">
            <div className="text--center">
              <div className={styles.statNumber}>100%</div>
              <div className={styles.statLabel}>TypeScript</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`Início`}
      description="Sistema de gestão completo para lava-rápidos com backend Node.js, frontend React e mobile React Native">
      <HomepageHeader />
      <main>
        <HomepageFeatures />
        <HomepageQuickStart />
        <HomepageStats />
      </main>
    </Layout>
  );
}